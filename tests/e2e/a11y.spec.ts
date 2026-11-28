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
