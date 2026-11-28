import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { Desktop, type DesktopApp, type DesktopAppProps } from "../index"

function FilesApp({ windowId }: DesktopAppProps) {
  return <div>Files body {windowId}</div>
}

const filesApp: DesktopApp = {
  id: "files",
  name: "Files",
  icon: "folder",
  component: FilesApp,
}

const dockItem = (): HTMLElement => screen.getByRole("button", { name: /^Files/ })

describe("Dock", () => {
  it("opens an app, shows a running state and minimizes on active click", async () => {
    const user = userEvent.setup()
    render(<Desktop apps={[filesApp]} />)

    expect(dockItem()).toHaveAttribute("data-running", "false")

    await user.click(dockItem())
    const window = await screen.findByRole("dialog", { name: "Files" })
    expect(dockItem()).toHaveAttribute("data-running", "true")
    expect(dockItem()).toHaveAttribute("aria-pressed", "true")

    await user.click(dockItem())
    expect(window).toHaveAttribute("data-mode", "minimized")
    expect(dockItem()).toHaveAttribute("data-minimized", "true")
    expect(dockItem()).toHaveAttribute("aria-pressed", "false")
  })

  it("opens the application launcher from the dock button", async () => {
    const user = userEvent.setup()
    render(<Desktop apps={[filesApp]} />)

    await user.click(screen.getByRole("button", { name: "Open application launcher" }))
    expect(await screen.findByRole("dialog", { name: "Application launcher" })).toBeInTheDocument()
  })
})

describe("SystemPanel", () => {
  it("shows a formatted clock and switches workspaces from the pills", async () => {
    const user = userEvent.setup()
    render(<Desktop apps={[filesApp]} />)

    const clock = screen.getByRole("button", { name: /Notifications and calendar/ })
    expect(within(clock).getByText(/\d{2}:\d{2}/)).toBeInTheDocument()

    const workspaceTwo = screen.getByRole("button", { name: "Workspace 2" })
    await user.click(workspaceTwo)
    expect(workspaceTwo).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("region", { name: "Workspace 2" })).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^Workspace 1/ }))
    expect(screen.getByRole("region", { name: "Workspace 1" })).toBeInTheDocument()
  })

  it("changes appearance from the control center", async () => {
    const user = userEvent.setup()
    const { container } = render(<Desktop apps={[filesApp]} />)
    const root = container.querySelector<HTMLElement>(".wui-root")
    if (!root) throw new Error("Missing theme root")

    await user.click(screen.getByRole("button", { name: "Open control center" }))
    const light = await screen.findByRole("button", { name: "Light" })
    await user.click(light)

    expect(light).toHaveAttribute("aria-pressed", "true")
    expect(root).toHaveAttribute("data-wui-theme", "light")
  })

  it("shows the notification center empty state", async () => {
    const user = userEvent.setup()
    render(<Desktop apps={[filesApp]} />)

    await user.click(screen.getByRole("button", { name: /Notifications and calendar/ }))
    expect(await screen.findByText("You're all caught up")).toBeInTheDocument()
    expect(
      screen.getByText("System and application notifications appear here."),
    ).toBeInTheDocument()
  })
})
