#!/usr/bin/env node
/**
 * Interaction benchmark harness.
 *
 * Measures frame pacing during a continuous window drag and launcher
 * input-to-first-actionable-render latency. These numbers are provisional and
 * software-rendered unless run on the documented reference machine with GPU
 * acceleration. See QUALITY.md for the full protocol.
 *
 * Usage: node bench/interaction-bench.mjs [baseUrl] [outFile]
 */
import { mkdir, writeFile } from "node:fs/promises"
import { cpus, totalmem, platform, release } from "node:os"
import { dirname } from "node:path"
import { chromium } from "@playwright/test"

const baseUrl = process.argv[2] ?? process.env.WUI_BASE_URL ?? "http://127.0.0.1:5173"
const outFile = process.argv[3] ?? "bench/results/provisional.json"

const percentile = (values, p) => {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))
  return Number(sorted[index].toFixed(2))
}

const summarize = (frames) => {
  const deltas = frames.filter((delta) => delta > 0)
  const dropped = deltas.filter((delta) => delta > 16.7).length
  return {
    samples: deltas.length,
    median: percentile(deltas, 50),
    p95: percentile(deltas, 95),
    p99: percentile(deltas, 99),
    droppedFrames: dropped,
    droppedProportion: deltas.length ? Number((dropped / deltas.length).toFixed(3)) : null,
  }
}

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await context.newPage()

const effects = process.env.WUI_BENCH_EFFECTS ?? "rich"

const openPlayground = async () => {
  await page.addInitScript((profile) => {
    localStorage.removeItem("wui-playground:session")
    localStorage.setItem(
      "wui-docs:appearance",
      JSON.stringify({ theme: "dark", density: "comfortable", effects: profile, contrast: "normal" }),
    )
  }, effects)
  await page.goto(`${baseUrl}/playground`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await page.locator('[data-slot="desktop"]').waitFor()
}

const openWindows = async (count) => {
  while ((await page.locator('[data-slot="window"]').count()) < count) {
    await page.getByRole("button", { name: "Open application launcher" }).click()
    const input = page.getByRole("combobox").first()
    await input.waitFor()
    await input.fill("editor")
    await page.keyboard.press("Enter")
    await page.waitForTimeout(60)
  }
}

const measureDrag = async () => {
  const header = page.locator('[data-slot="window"][data-focused="true"] [data-slot="window-header"]').first()
  const box = await header.boundingBox()
  if (!box) throw new Error("No focused window header")
  await page.evaluate(() => {
    window.__wuiFrames = []
    window.__wuiSampling = true
    let last = performance.now()
    const tick = (now) => {
      window.__wuiFrames.push(now - last)
      last = now
      if (window.__wuiSampling) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  const startX = box.x + box.width / 2
  const startY = box.y + box.height / 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  const started = Date.now()
  let step = 0
  while (Date.now() - started < 3000) {
    step += 1
    await page.mouse.move(startX + Math.sin(step / 12) * 100, startY + Math.cos(step / 16) * 60)
    await page.waitForTimeout(8)
  }
  await page.mouse.up()
  const frames = await page.evaluate(() => {
    window.__wuiSampling = false
    return window.__wuiFrames
  })
  return summarize(frames)
}

const measureLauncher = async () => {
  await page.locator('[data-slot="desktop"]').evaluate((element) => element.focus())
  await page.evaluate(() => {
    window.__wuiLauncher = { start: 0, first: 0 }
    document.addEventListener(
      "keydown",
      (event) => {
        if (!(event.ctrlKey && event.key.toLowerCase() === "k")) return
        window.__wuiLauncher.start = performance.now()
        const observer = new MutationObserver(() => {
          if (document.querySelector('[role="combobox"]') && !window.__wuiLauncher.first) {
            window.__wuiLauncher.first = performance.now()
            observer.disconnect()
          }
        })
        observer.observe(document.body, { childList: true, subtree: true })
      },
      true,
    )
  })
  const trials = []
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press("Control+k")
    await page.getByRole("combobox").first().waitFor()
    const latency = await page.evaluate(() => {
      const { start, first } = window.__wuiLauncher
      window.__wuiLauncher = { start: 0, first: 0 }
      return first && start ? first - start : null
    })
    if (latency !== null) trials.push(latency)
    await page.keyboard.press("Escape")
    await page.waitForTimeout(220)
  }
  return {
    samples: trials.length,
    median: percentile(trials, 50),
    p95: percentile(trials, 95),
    values: trials.map((value) => Number(value.toFixed(2))),
  }
}

const windows = {}
for (const count of [1, 5, 20]) {
  await openPlayground()
  await openWindows(count)
  windows[count] = await measureDrag()
  console.log(`${count} windows`, windows[count])
}

await openPlayground()
const launcher = await measureLauncher()
console.log("launcher", launcher)

const result = {
  kind: "provisional",
  warning:
    "Headless Chromium, software rendering, no GPU acceleration. Not a hardware-accelerated baseline and not directly comparable to a desktop run.",
  capturedAt: new Date().toISOString(),
  environment: {
    baseUrl,
    browser: browser.version(),
    viewport: "1440x900",
    deviceScaleFactor: 1,
    refreshRateTarget: "60 Hz",
    theme: "dark",
    density: "comfortable",
    effects,
    os: `${platform()} ${release()}`,
    cpu: cpus()[0]?.model ?? "unknown",
    totalMemoryBytes: totalmem(),
    node: process.version,
  },
  scenarios: { drag: windows, launcher },
  method: {
    drag:
      "Real Playwright pointer drag over the focused window header for 3s with requestAnimationFrame sampling; p95/p99 frame intervals and >16.7ms frame proportion.",
    launcher:
      "In-page mutation timestamp from Control+K keydown to the launcher combobox appearing; 10 trials, first actionable render (not entrance animation completion).",
  },
}

await mkdir(dirname(outFile), { recursive: true })
await writeFile(outFile, `${JSON.stringify(result, null, 2)}\n`)
console.log(`wrote ${outFile}`)
await browser.close()
