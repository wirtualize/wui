#!/usr/bin/env node
/**
 * Deterministic reference screenshots for the canonical WUI desktop.
 *
 * Captures the playground at representative theme / density / effects
 * combinations. Requires a running docs server (pnpm dev) unless BASE_URL is
 * provided by the caller.
 *
 * Usage: pnpm screenshots [baseUrl] [outDir]
 */
import { mkdir } from "node:fs/promises"
import { chromium } from "@playwright/test"

const baseUrl = process.argv[2] ?? process.env.WUI_SCREENSHOT_BASE ?? "http://127.0.0.1:5173"
const outDir = process.argv[3] ?? process.env.WUI_SCREENSHOT_DIR ?? "artifacts/reference"
const combinations = [
  { theme: "dark", density: "comfortable", effects: "rich" },
  { theme: "dark", density: "compact", effects: "performance" },
  { theme: "dark", density: "touch", effects: "balanced" },
  { theme: "light", density: "comfortable", effects: "rich" },
  { theme: "light", density: "compact", effects: "performance" },
  { theme: "light", density: "touch", effects: "balanced" },
]

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })

for (const combination of combinations) {
  await page.addInitScript((appearance) => {
    localStorage.setItem("wui-docs:appearance", JSON.stringify(appearance))
    localStorage.removeItem("wui-playground:session")
  }, { ...combination, contrast: "normal" })
  await page.goto(`${baseUrl}/playground`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(900)
  const name = `${combination.theme}-${combination.density}-${combination.effects}.png`
  await page.screenshot({ path: `${outDir}/${name}` })
  console.log(`captured ${outDir}/${name}`)
}

// Component catalog affordability check: capture the library index too.
await page.goto(`${baseUrl}/docs/components`, { waitUntil: "networkidle" })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${outDir}/components-index.png`, fullPage: true })
console.log(`captured ${outDir}/components-index.png`)

await browser.close()
