import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  Desktop,
  DesktopProvider,
  NotificationCenter,
  type DesktopApp,
  type DesktopAppProps,
  useDesktop,
  useDesktopState,
} from "../index"
import {
  DesktopStore,
  createInitialState,
  createMemoryStorage,
  serializeSession,
} from "@wirtualize/wui-core"

function FilesApp({ windowId }: DesktopAppProps) {
  return <div>Files content for {windowId}</div>
}

const filesApp: DesktopApp = {
  id: "files",
  name: "Files",
  icon: "folder",
  component: FilesApp,
  singleton: true,
}

function OpenAppProbe() {
  const { openApp, appearance, setAppearance } = useDesktop()
  const state = useDesktopState()
  return (
    <div>
      <button type="button" onClick={() => openApp("files")}>
        Open files
      </button>
      <button
        type="button"
        onClick={() =>
          setAppearance({ theme: "light", density: "compact", effects: "performance", contrast: "high" })
        }
      >
        Change appearance
      </button>
      <output data-testid="window-count">{state.windows.length}</output>
      <output data-testid="titles">{state.windows.map((window) => window.title).join("|")}</output>
      <output data-testid="appearance">
        {appearance.theme}:{appearance.density}:{appearance.effects}:{appearance.contrast}
      </output>
    </div>
  )
}

function NotifyProbe() {
  const { store } = useDesktop()
  return (
    <div>
      <button
        type="button"
        onClick={() => store.pushNotification({ appId: "system", title: "Update ready", body: "Restart to install" })}
      >
        Push notification
      </button>
      <NotificationCenter />
    </div>
  )
}

afterEach(() => {
  vi.useRealTimers()
})

describe("Desktop shell", () => {
  it("renders a fixture application window inside the active workspace", () => {
    render(
      <Desktop
        apps={[filesApp]}
        initialWindows={[{ appId: "files", title: "Files" }]}
      />,
    )

    expect(screen.getByRole("region", { name: "Workspace 1" })).toBeInTheDocument()
    expect(screen.getByRole("dialog", { name: "Files" })).toBeInTheDocument()
    expect(screen.getByText(/Files content for win-/)).toBeInTheDocument()
    expect(screen.getByRole("toolbar", { name: "Application dock" })).toBeInTheDocument()
  })

  it("opens the launcher with Mod+K from inside the desktop and closes it with Escape", async () => {
    const user = userEvent.setup()
    render(<Desktop apps={[filesApp]} />)

    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true })
    expect(screen.queryByRole("dialog", { name: "Application launcher" })).not.toBeInTheDocument()

    fireEvent.keyDown(screen.getByRole("region", { name: "Workspace 1" }), {
      key: "k",
      ctrlKey: true,
    })

    const launcher = await screen.findByRole("dialog", { name: "Application launcher" })
    expect(launcher).toBeInTheDocument()

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    await user.keyboard("{Escape}")

    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Application launcher" })).not.toBeInTheDocument(),
    )
  })

  it("toggles the launcher closed with the same shortcut", async () => {
    render(<Desktop apps={[filesApp]} />)
    const region = screen.getByRole("region", { name: "Workspace 1" })

    fireEvent.keyDown(region, { key: "k", ctrlKey: true })
    await screen.findByRole("dialog", { name: "Application launcher" })

    fireEvent.keyDown(region, { key: "k", ctrlKey: true })
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Application launcher" })).not.toBeInTheDocument(),
    )
  })
})

describe("DesktopProvider", () => {
  it("reuses a singleton app window", async () => {
    const user = userEvent.setup()
    render(
      <DesktopProvider apps={[filesApp]}>
        <OpenAppProbe />
      </DesktopProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Open files" }))
    await user.click(screen.getByRole("button", { name: "Open files" }))

    expect(screen.getByTestId("window-count")).toHaveTextContent("1")
    expect(screen.getByTestId("titles")).toHaveTextContent("Files")
  })

  it("pushes notifications and marks them read from the notification center", async () => {
    const user = userEvent.setup()
    render(
      <DesktopProvider apps={[filesApp]}>
        <NotifyProbe />
      </DesktopProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Push notification" }))
    await user.click(screen.getByRole("button", { name: "Notifications" }))

    expect(await screen.findByText("Update ready")).toBeInTheDocument()
    expect(screen.getByText("1 new")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Mark all read" }))
    await waitFor(() => expect(screen.queryByText("1 new")).not.toBeInTheDocument())
  })

  it("applies appearance changes to the scoped theme wrapper", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <DesktopProvider apps={[filesApp]}>
        <OpenAppProbe />
      </DesktopProvider>,
    )
    const root = container.querySelector<HTMLElement>(".wui-root")
    if (!root) throw new Error("Missing theme root")

    expect(root).toHaveAttribute("data-wui-theme", "dark")
    await user.click(screen.getByRole("button", { name: "Change appearance" }))

    expect(root).toHaveAttribute("data-wui-theme", "light")
    expect(root).toHaveAttribute("data-density", "compact")
    expect(root).toHaveAttribute("data-wui-effects", "performance")
    expect(root).toHaveAttribute("data-contrast", "high")
    expect(screen.getByTestId("appearance")).toHaveTextContent("light:compact:performance:high")
  })

  it("persists the session and appearance through the supplied storage adapter", () => {
    vi.useFakeTimers()
    const storage = createMemoryStorage()
    render(
      <DesktopProvider
        apps={[filesApp]}
        persistence={{ key: "test-desktop", storage }}
      >
        <OpenAppProbe />
      </DesktopProvider>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Open files" }))
    act(() => {
      vi.advanceTimersByTime(701)
    })

    const rawSession = storage.getItem("test-desktop:session")
    expect(rawSession).not.toBeNull()
    const session = JSON.parse(rawSession ?? "{}") as {
      version?: number
      state?: { windows: { title: string }[] }
    }
    expect(session.version).toBe(1)
    expect(session.state?.windows.map((window) => window.title)).toEqual(["Files"])

    const rawAppearance = storage.getItem("test-desktop:appearance")
    expect(rawAppearance).not.toBeNull()
    expect(JSON.parse(rawAppearance ?? "{}")).toMatchObject({ theme: "dark", density: "comfortable" })
  })

  it("restores a persisted session instead of opening initial windows", () => {
    const storage = createMemoryStorage()
    const seedStore = new DesktopStore(createInitialState({ workspaceCount: 4 }))
    seedStore.openWindow({ appId: "files", title: "Restored files" })
    storage.setItem("restore-desktop:session", serializeSession(seedStore.getState()))

    render(
      <DesktopProvider
        apps={[filesApp]}
        initialWindows={[{ appId: "files", title: "Fresh files" }]}
        persistence={{ key: "restore-desktop", storage }}
      >
        <OpenAppProbe />
      </DesktopProvider>,
    )

    expect(screen.getByTestId("window-count")).toHaveTextContent("1")
    expect(screen.getByTestId("titles")).toHaveTextContent("Restored files")
    expect(screen.getByTestId("titles")).not.toHaveTextContent("Fresh files")
  })

  it("falls back to initial windows when the stored session is unusable", () => {
    const storage = createMemoryStorage()
    storage.setItem("broken-desktop:session", "{not json")
    storage.setItem("broken-desktop:appearance", "{not json")

    render(
      <DesktopProvider
        apps={[filesApp]}
        initialWindows={[{ appId: "files", title: "Fresh files" }]}
        persistence={{ key: "broken-desktop", storage }}
      >
        <OpenAppProbe />
      </DesktopProvider>,
    )

    expect(screen.getByTestId("titles")).toHaveTextContent("Fresh files")
  })
})
