import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ThemeProvider, useWuiTheme } from "../index"

const themeRoot = (container: HTMLElement): HTMLElement => {
  const root = container.querySelector<HTMLElement>(".wui-root")
  if (!root) throw new Error("Missing theme root")
  return root
}

const clearDocumentTheme = () => {
  delete document.documentElement.dataset.wuiTheme
  delete document.documentElement.dataset.density
  delete document.documentElement.dataset.wuiEffects
  delete document.documentElement.dataset.contrast
}

afterEach(clearDocumentTheme)

describe("ThemeProvider", () => {
  it("sets scoped data attributes on its wrapper only", () => {
    const { container } = render(
      <ThemeProvider theme="dark" density="compact" effects="performance" contrast="high">
        <p>Content</p>
      </ThemeProvider>,
    )
    const root = themeRoot(container)

    expect(root).toHaveAttribute("data-wui-theme", "dark")
    expect(root).toHaveAttribute("data-density", "compact")
    expect(root).toHaveAttribute("data-wui-effects", "performance")
    expect(root).toHaveAttribute("data-contrast", "high")
    expect(document.documentElement.dataset.wuiTheme).toBeUndefined()
  })

  it("resolves system theme and defaults", () => {
    const { container } = render(
      <ThemeProvider>
        <p>Content</p>
      </ThemeProvider>,
    )
    const root = themeRoot(container)
    expect(root).toHaveAttribute("data-wui-theme", "light")
    expect(root).toHaveAttribute("data-density", "comfortable")
    expect(root).toHaveAttribute("data-wui-effects", "rich")
    expect(root).not.toHaveAttribute("data-contrast")
  })

  it("engages Touch density automatically for coarse pointers", () => {
    const matchMedia = vi.mocked(window.matchMedia)
    const original = matchMedia.getMockImplementation()
    matchMedia.mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("pointer: coarse"),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    try {
      const { container } = render(
        <ThemeProvider>
          <p>Content</p>
        </ThemeProvider>,
      )
      expect(themeRoot(container)).toHaveAttribute("data-density", "touch")
    } finally {
      if (original) matchMedia.mockImplementation(original)
    }
  })

  it("omits the high-contrast attribute in normal mode", () => {
    const { container } = render(
      <ThemeProvider contrast="normal">
        <p>Content</p>
      </ThemeProvider>,
    )
    expect(themeRoot(container)).not.toHaveAttribute("data-contrast")
  })

  it("mirrors attributes onto the document when applyToDocument is enabled and removes them again", async () => {
    const { rerender } = render(
      <ThemeProvider applyToDocument theme="dark" density="compact" effects="balanced" contrast="high">
        <p>Content</p>
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(document.documentElement.dataset.wuiTheme).toBe("dark")
      expect(document.documentElement.dataset.density).toBe("compact")
      expect(document.documentElement.dataset.wuiEffects).toBe("balanced")
      expect(document.documentElement.dataset.contrast).toBe("high")
    })

    rerender(
      <ThemeProvider applyToDocument theme="light" density="touch" effects="rich" contrast="normal">
        <p>Content</p>
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(document.documentElement.dataset.wuiTheme).toBe("light")
      expect(document.documentElement.dataset.density).toBe("touch")
      expect(document.documentElement.dataset.wuiEffects).toBe("rich")
      expect(document.documentElement.dataset.contrast).toBeUndefined()
    })
  })

  it("syncs controlled props after rerender", async () => {
    const { container, rerender } = render(
      <ThemeProvider theme="dark" density="comfortable">
        <p>Content</p>
      </ThemeProvider>,
    )
    expect(themeRoot(container)).toHaveAttribute("data-wui-theme", "dark")

    rerender(
      <ThemeProvider theme="light" density="touch">
        <p>Content</p>
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(themeRoot(container)).toHaveAttribute("data-wui-theme", "light")
      expect(themeRoot(container)).toHaveAttribute("data-density", "touch")
    })
  })

  it("exposes theme values and setters through useWuiTheme", async () => {
    const user = userEvent.setup()
    function Probe() {
      const { resolvedTheme, density, setDensity } = useWuiTheme()
      return (
        <button type="button" onClick={() => setDensity("compact")}>
          {resolvedTheme}:{density}
        </button>
      )
    }

    const { container } = render(
      <ThemeProvider theme="dark">
        <Probe />
      </ThemeProvider>,
    )

    expect(screen.getByRole("button")).toHaveTextContent("dark:comfortable")
    await user.click(screen.getByRole("button"))
    expect(themeRoot(container)).toHaveAttribute("data-density", "compact")
    expect(screen.getByRole("button")).toHaveTextContent("dark:compact")
  })

  it("throws when useWuiTheme is used outside the provider", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    function Orphan() {
      useWuiTheme()
      return null
    }
    expect(() => render(<Orphan />)).toThrow("useWuiTheme must be used inside <ThemeProvider>")
    consoleError.mockRestore()
  })
})
