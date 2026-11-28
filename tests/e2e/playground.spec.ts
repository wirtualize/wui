import { expect, test } from "@playwright/test"

test.describe("playground", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("wui-playground:session")
      localStorage.setItem(
        "wui-docs:appearance",
        JSON.stringify({ theme: "dark", density: "comfortable", effects: "rich", contrast: "normal" }),
      )
    })
    await page.goto("/playground")
    await expect(page.locator('[data-slot="desktop"]')).toBeVisible()
  })

  test("opens an application from the command launcher", async ({ page }) => {
    await page.keyboard.press("Control+k")
    const search = page.getByRole("combobox").first()
    await expect(search).toBeFocused()
    await search.fill("calculator")
    await page.keyboard.press("Enter")
    const calculator = page.locator('[data-slot="window"]', { hasText: "Calculator" })
    await expect(calculator).toBeVisible()
    await expect(calculator.getByRole("button", { name: "Close window" })).toBeVisible()
    await calculator.getByRole("button", { name: "Close window" }).click()
    await expect(calculator).toHaveCount(0)
  })

  test("starts applications from the dock and focuses windows", async ({ page }) => {
    const dock = page.locator('[data-slot="dock"]')
    await dock.getByRole("button", { name: /^Editor/ }).click()
    const editor = page.getByRole("dialog", { name: "Editor" })
    await expect(editor).toBeVisible()
    await expect(editor).toHaveAttribute("data-focused", "true")
  })

  test("drags a window by its header", async ({ page }) => {
    const dock = page.locator('[data-slot="dock"]')
    await dock.getByRole("button", { name: /^Calculator/ }).click()
    const window = page.locator('[data-slot="window"]', { hasText: "Calculator" })
    await expect(window).toBeVisible()
    const before = await window.evaluate((element) => getComputedStyle(element).transform)
    const header = window.locator('[data-slot="window-header"]')
    const box = await header.boundingBox()
    if (!box) throw new Error("Window header has no box")
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 90, box.y + box.height / 2 + 45, { steps: 8 })
    await page.mouse.up()
    const after = await window.evaluate((element) => getComputedStyle(element).transform)
    expect(after).not.toBe(before)
  })

  test("switches workspaces from the panel", async ({ page }) => {
    await page.locator('[data-slot="dock"]').getByRole("button", { name: /^Files/ }).click()
    await expect(page.locator('[data-slot="window"]')).toHaveCount(2)
    await page.getByRole("button", { name: /^Workspace 2/ }).click()
    await expect(page.getByRole("button", { name: /^Workspace 2/ })).toHaveAttribute("aria-pressed", "true")
    await expect(page.locator('[data-slot="window"]')).toHaveCount(0)
  })

  test("changes theme and effects from the control center", async ({ page }) => {
    await page.getByRole("button", { name: /open control center/i }).click()
    await page.getByRole("button", { name: "Light", exact: true }).click()
    await expect(page.getByRole("button", { name: "Light", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await page.getByRole("button", { name: /Performance/ }).click()
    await expect(page.getByRole("button", { name: /Performance/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await page.keyboard.press("Escape")
  })

  test("launcher reopens after keyboard dismissal", async ({ page }) => {
    await page.keyboard.press("Control+k")
    await expect(page.getByRole("combobox").first()).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("combobox")).toHaveCount(0)
    await page.keyboard.press("Control+k")
    await expect(page.getByRole("combobox").first()).toBeVisible()
  })

  test("window menu exposes snapping and fullscreen", async ({ page }) => {
    await page.locator('[data-slot="dock"]').getByRole("button", { name: /^Calculator/ }).click()
    const window = page.getByRole("dialog", { name: "Calculator" })
    await window.getByRole("button", { name: "Window menu" }).click()
    await page.getByRole("menuitem", { name: "Snap to" }).hover()
    await page.getByRole("menuitem", { name: "Left half" }).click()
    await expect(window).toHaveAttribute("data-mode", "snapped")
    await window.getByRole("button", { name: "Window menu" }).click()
    await page.getByRole("menuitem", { name: "Enter fullscreen" }).click()
    await expect(window).toHaveAttribute("data-mode", "fullscreen")
    await window.getByRole("button", { name: "Window menu" }).click()
    await page.getByRole("menuitem", { name: "Exit fullscreen" }).click()
    await expect(window).toHaveAttribute("data-mode", "normal")
  })

  test("task switcher is keyboard accessible", async ({ page }) => {
    await page.locator('[data-slot="dock"]').getByRole("button", { name: /^Settings/ }).click()
    await page.keyboard.press("Alt+/")
    const switcher = page.getByRole("dialog", { name: "Switch window" })
    await expect(switcher).toBeVisible()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Enter")
    await expect(switcher).toHaveCount(0)
  })
})
