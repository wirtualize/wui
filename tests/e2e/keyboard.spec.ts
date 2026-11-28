import { expect, test } from "@playwright/test"

test.describe("keyboard", () => {
  test("skip link is the first focus target", async ({ page }) => {
    await page.goto("/docs")
    const skip = page.getByRole("link", { name: "Skip to content" })
    await expect(skip).toBeAttached()
    await page.keyboard.press("Tab")
    await expect(skip).toBeFocused()
  })

  test("documentation search opens with Control+K and closes with Escape", async ({ page }) => {
    await page.goto("/docs")
    await expect(page.getByRole("button", { name: "Search documentation" }).first()).toBeVisible()
    await page.keyboard.press("Control+k")
    const dialog = page.getByRole("dialog", { name: "Documentation search" })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole("combobox").first()).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
  })

  test("launcher ignores shortcuts while typing in the docs search", async ({ page }) => {
    await page.goto("/docs")
    await expect(page.getByRole("button", { name: "Search documentation" }).first()).toBeVisible()
    await page.keyboard.press("Control+k")
    const search = page.getByRole("combobox").first()
    await expect(search).toBeFocused()
    await page.keyboard.type("window manager")
    await expect(search).toHaveValue("window manager")
  })

  test("dialog demo traps and restores focus", async ({ page }) => {
    await page.goto("/docs/components/dialog")
    await page.getByRole("button", { name: "Create workspace" }).click()
    const dialog = page.getByRole("dialog", { name: "Create workspace" })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("textbox", { name: /workspace name/i })).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Create workspace" })).toBeFocused()
  })
})
