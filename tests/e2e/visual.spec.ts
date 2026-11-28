import { expect, test } from "@playwright/test"

/**
 * Small visual gate for the documentation shell. Canonical desktop captures
 * across the full 18-combination matrix live in artifacts/reference for manual
 * review; this test catches unintended layout drift on every PR.
 */
for (const theme of ["dark", "light"] as const) {
  test(`documentation introduction is stable (${theme})`, async ({ page }) => {
    await page.addInitScript((mode) => {
      localStorage.setItem(
        "wui-docs:appearance",
        JSON.stringify({ theme: mode, density: "comfortable", effects: "rich", contrast: "normal" }),
      )
    }, theme)
    await page.goto("/docs")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    await expect(page).toHaveScreenshot(`docs-introduction-${theme}.png`, {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.01,
    })
  })
}
