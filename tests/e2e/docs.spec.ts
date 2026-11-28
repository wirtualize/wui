import { expect, test } from "@playwright/test"

test.describe("documentation", () => {
  test("landing page presents the product and a live desktop", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Desktop-grade interfaces")
    await expect(page.locator('[data-slot="desktop"]').first()).toBeVisible()
    await expect(page.getByRole("link", { name: /open playground/i })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test("introduction and installation are reachable and readable", async ({ page }) => {
    await page.goto("/docs")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.getByRole("link", { name: "Installation", exact: true }).click()
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Installation")
    await expect(page.getByText(/pre-release/i).first()).toBeVisible()
  })

  test("component catalog filters and opens a detail page", async ({ page }) => {
    await page.goto("/docs/components")
    const filter = page.getByRole("searchbox", { name: /filter components/i })
    await filter.fill("command")
    await expect(page.getByRole("heading", { name: "Command palette" })).toBeVisible()
    await page.getByRole("heading", { name: "Command palette" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Command palette")
    await expect(page.getByRole("tab", { name: "Preview" })).toBeVisible()
    await page.getByRole("button", { name: /open command launcher/i }).click()
    await expect(page.getByRole("combobox").first()).toBeVisible()
    await page.keyboard.press("Escape")
  })

  test("guide routes render a level-one heading", async ({ page }) => {
    const routes = [
      "/docs/quick-start",
      "/docs/design-philosophy",
      "/docs/architecture",
      "/docs/tokens",
      "/docs/colors",
      "/docs/typography",
      "/docs/iconography",
      "/docs/density",
      "/docs/effects",
      "/docs/motion",
      "/docs/accessibility",
      "/docs/keyboard",
      "/docs/desktop",
      "/docs/window-management",
      "/docs/workspaces",
      "/docs/application-layouts",
      "/docs/theming",
      "/docs/customization",
      "/docs/registry",
      "/docs/examples",
      "/docs/contributing",
      "/docs/changelog",
    ]
    for (const route of routes) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBeLessThan(400)
      await expect(page.getByRole("heading", { level: 1 }).first(), route).toBeVisible()
    }
  })

  test("unknown routes show a useful not-found page", async ({ page }) => {
    await page.goto("/docs/does-not-exist")
    await expect(page.getByRole("heading", { name: /not in the workspace/i })).toBeVisible()
  })
})
