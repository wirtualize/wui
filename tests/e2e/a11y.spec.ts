import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const surfaces = ["/", "/docs", "/docs/components/button", "/docs/colors", "/docs/accessibility"]

for (const surface of surfaces) {
  test(`axe: ${surface}`, async ({ page }) => {
    await page.goto(surface)
    await page.waitForLoadState("networkidle")
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(
      results.violations,
      results.violations
        .map(
          (violation) =>
            `${violation.id}: ${violation.help} (${violation.nodes
              .slice(0, 4)
              .map((node) => node.target.join(" "))
              .join(" | ")})`,
        )
        .join("\n"),
    ).toEqual([])
  })
}

test("axe: playground shell", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("wui-playground:session")
  })
  await page.goto("/playground")
  await expect(page.locator('[data-slot="desktop"]')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(
    results.violations,
    results.violations
      .map((violation) => `${violation.id}: ${violation.help}`)
      .join("\n"),
  ).toEqual([])
})

test("axe: every documented component page", async ({ page }) => {
  test.setTimeout(600_000)
  await page.goto("/docs/components")
  await page.waitForSelector('a[href*="/docs/components/"]')
  const slugs = await page.evaluate(() =>
    [...new Set(
      [...document.querySelectorAll<HTMLAnchorElement>('a[href*="/docs/components/"]')].map(
        (anchor) => anchor.getAttribute("href")?.split("/").pop() ?? "",
      ),
    )].filter(Boolean),
  )
  expect(slugs.length).toBeGreaterThan(40)
  const failures: string[] = []
  for (const slug of slugs) {
    await page.goto(`/docs/components/${slug}`)
    await page.waitForLoadState("networkidle")
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    for (const violation of results.violations) {
      failures.push(
        `${slug}: ${violation.id} → ${violation.nodes.slice(0, 3).map((node) => node.target.join(" ")).join(" | ")}`,
      )
    }
  }
  expect(failures, failures.join("\n")).toEqual([])
})
