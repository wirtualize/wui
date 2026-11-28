import { expect, test } from "@playwright/test"

test.describe("compact layout", () => {
  test("docs navigation moves into a drawer", async ({ page }) => {
    await page.setViewportSize({ width: 560, height: 900 })
    await page.goto("/docs")
    await expect(page.getByRole("button", { name: "Open documentation navigation" })).toBeVisible()
    await page.getByRole("button", { name: "Open documentation navigation" }).click()
    await expect(page.getByRole("navigation", { name: "Documentation" })).toBeVisible()
    await page.getByRole("link", { name: "Installation", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Installation")
  })

  test("landing page has no horizontal overflow", async ({ page }) => {
    await page.goto("/")
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })
})
