import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { Desktop, type DesktopApp, type DesktopAppProps, type WindowSpec } from "../index"

function FilesApp({ windowId }: DesktopAppProps) {
  return <div>Files body {windowId}</div>
}

function TerminalApp({ windowId }: DesktopAppProps) {
  return <div>Terminal body {windowId}</div>
}

const apps: DesktopApp[] = [
  { id: "files", name: "Files", icon: "folder", component: FilesApp },
  { id: "terminal", name: "Terminal", icon: "terminal", component: TerminalApp },
]

const initialWindows = [
  { appId: "files", title: "Files" },
  { appId: "terminal", title: "Terminal" },
]

const renderDesktop = (windows: WindowSpec[] = initialWindows) =>
  render(<Desktop apps={apps} initialWindows={windows} />)

const windowByName = (name: string): HTMLElement => screen.getByRole("dialog", { name })

const headerOf = (element: HTMLElement): HTMLElement => {
  const header = element.querySelector<HTMLElement>("[data-window-drag-handle]")
  if (!header) throw new Error("Missing window header")
  return header
}

describe("window focus and closing", () => {
  it("exposes each window as a labelled dialog region", () => {
    renderDesktop()

    const files = windowByName("Files")
    const terminal = windowByName("Terminal")
    expect(files).toHaveAttribute("role", "dialog")
    expect(terminal).toHaveAttribute("role", "dialog")
    expect(files).not.toHaveAttribute("aria-modal")
    expect(files).toHaveAttribute("data-focused", "false")
    expect(terminal).toHaveAttribute("data-focused", "true")
  })

  it("focuses a window on pointer down", async () => {
    renderDesktop()
    const files = windowByName("Files")
    const terminal = windowByName("Terminal")

    fireEvent.pointerDown(files, { button: 0 })

    expect(files).toHaveAttribute("data-focused", "true")
    expect(terminal).toHaveAttribute("data-focused", "false")
  })

  it("removes a window from its close button and moves focus", async () => {
    const user = userEvent.setup()
    renderDesktop()
    const files = windowByName("Files")
    const terminal = windowByName("Terminal")

    await user.click(within(files).getByRole("button", { name: "Close window" }))

    expect(screen.queryByRole("dialog", { name: "Files" })).not.toBeInTheDocument()
    expect(terminal).toHaveAttribute("data-focused", "true")
  })
})

describe("window controls", () => {
  it("minimizes and restores from the dock", async () => {
    const user = userEvent.setup()
    renderDesktop()
    const files = windowByName("Files")

    await user.click(within(files).getByRole("button", { name: "Minimize window" }))

    expect(files).toHaveAttribute("data-mode", "minimized")
    expect(files).toHaveStyle({ visibility: "hidden" })

    await user.click(screen.getByRole("button", { name: "Restore Files" }))
    expect(files).toHaveAttribute("data-mode", "normal")
    expect(files).not.toHaveStyle({ visibility: "hidden" })
  })

  it("toggles maximize and restore", async () => {
    const user = userEvent.setup()
    renderDesktop()
    const files = windowByName("Files")

    await user.click(within(files).getByRole("button", { name: "Maximize window" }))
    expect(files).toHaveAttribute("data-mode", "maximized")

    await user.click(within(files).getByRole("button", { name: "Restore window" }))
    expect(files).toHaveAttribute("data-mode", "normal")
  })
})

describe("workspaces", () => {
  it("hides windows on other workspaces and restores them on return", async () => {
    const user = userEvent.setup()
    renderDesktop()

    await user.click(screen.getByRole("button", { name: "Workspace 2" }))

    expect(screen.queryByRole("dialog", { name: "Files" })).not.toBeInTheDocument()
    expect(screen.queryByRole("dialog", { name: "Terminal" })).not.toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Workspace 2" })).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^Workspace 1/ }))

    expect(screen.getByRole("dialog", { name: "Files" })).toBeInTheDocument()
    expect(screen.getByRole("dialog", { name: "Terminal" })).toBeInTheDocument()
  })
})

describe("window dragging", () => {
  it("commits geometry to the store on pointer up", () => {
    renderDesktop([
      { appId: "files", title: "Files", geometry: { x: 100, y: 100, width: 400, height: 300 } },
    ])
    const region = screen.getByRole("region", { name: "Workspace 1" })
    const files = windowByName("Files")
    const header = headerOf(files)

    const canvasRect = {
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 1000,
      bottom: 700,
      width: 1000,
      height: 700,
      toJSON: () => ({}),
    } as DOMRect
    vi.spyOn(region, "getBoundingClientRect").mockReturnValue(canvasRect)
    vi.spyOn(header, "getBoundingClientRect").mockReturnValue({
      ...canvasRect,
      left: 100,
      top: 100,
      width: 400,
      height: 40,
    })

    // The window starts at 100,100 with an explicit geometry below.
    expect(files.style.transform).toContain("translate3d(100px, 100px")

    fireEvent.pointerDown(header, { button: 0, clientX: 150, clientY: 110, pointerId: 1 })
    fireEvent.pointerMove(header, { clientX: 250, clientY: 160, pointerId: 1 })
    fireEvent.pointerUp(header, { clientX: 250, clientY: 160, pointerId: 1 })

    expect(files.style.transform).toContain("translate3d(200px, 150px")
  })
})
