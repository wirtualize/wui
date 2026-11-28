import { describe, expect, it, vi } from "vitest"
import {
  DEFAULT_WINDOW_HEIGHT,
  DEFAULT_WINDOW_WIDTH,
  DesktopStore,
  createInitialState,
  snapZoneGeometry,
  tileColumns,
} from "../index"

const storeWith = (workspaceCount = 4): DesktopStore =>
  new DesktopStore(createInitialState({ workspaceCount }))

const open = (
  store: DesktopStore,
  title: string,
  extra: { workspaceId?: string; parentWindowId?: string; geometry?: { x: number; y: number; width: number; height: number } } = {},
): string => store.openWindow({ appId: title.toLowerCase(), title, ...extra })

const windowById = (store: DesktopStore, id: string) => {
  const window = store.getState().windows.find((candidate) => candidate.id === id)
  if (!window) throw new Error(`Missing window ${id}`)
  return window
}

describe("createInitialState", () => {
  it("creates the requested number of workspaces with the first active", () => {
    const state = createInitialState({ workspaceCount: 3 })
    expect(state.workspaces).toHaveLength(3)
    expect(state.workspaces.map((workspace) => workspace.id)).toEqual([
      "workspace-1",
      "workspace-2",
      "workspace-3",
    ])
    expect(state.workspaces.map((workspace) => workspace.name)).toEqual(["1", "2", "3"])
    expect(state.workspaces.every((workspace) => workspace.tiling === false)).toBe(true)
    expect(state.activeWorkspaceId).toBe("workspace-1")
    expect(state.focusedWindowId).toBeNull()
    expect(state.windows).toEqual([])
    expect(state.notifications).toEqual([])
    expect(state.launcherOpen).toBe(false)
    expect(state.nextZIndex).toBe(10)
  })

  it("always provides at least one workspace", () => {
    expect(createInitialState({ workspaceCount: 0 }).workspaces).toHaveLength(1)
    expect(createInitialState({ workspaceCount: -4 }).workspaces).toHaveLength(1)
    expect(createInitialState().workspaces).toHaveLength(1)
  })
})

describe("openWindow and focus", () => {
  it("opens with defaults, focuses the new window and raises its z-index", () => {
    const store = storeWith()
    const first = open(store, "Files")
    const stateAfterFirst = store.getState()
    expect(stateAfterFirst.focusedWindowId).toBe(first)
    expect(stateAfterFirst.nextZIndex).toBe(11)

    const second = open(store, "Terminal")
    const state = store.getState()
    const firstWindow = windowById(store, first)
    const secondWindow = windowById(store, second)

    expect(state.windows).toHaveLength(2)
    expect(state.focusedWindowId).toBe(second)
    expect(secondWindow.zIndex).toBeGreaterThan(firstWindow.zIndex)
    expect(firstWindow.geometry.width).toBe(DEFAULT_WINDOW_WIDTH)
    expect(firstWindow.geometry.height).toBe(DEFAULT_WINDOW_HEIGHT)
    expect(firstWindow.mode).toBe("normal")
    expect(firstWindow.workspaceId).toBe("workspace-1")
  })

  it("focusing an unfocused window raises it without reordering the array", () => {
    const store = storeWith()
    const first = open(store, "Files")
    const second = open(store, "Terminal")
    const order = store.getState().windows.map((window) => window.id)

    store.focusWindow(first)

    const state = store.getState()
    expect(state.focusedWindowId).toBe(first)
    expect(windowById(store, first).zIndex).toBeGreaterThan(windowById(store, second).zIndex)
    expect(state.windows.map((window) => window.id)).toEqual(order)
  })

  it("keeps state identity when focusing the already-focused window", () => {
    const store = storeWith()
    const id = open(store, "Files")
    const focused = store.getState()
    store.focusWindow(id)
    expect(store.getState()).toBe(focused)
  })

  it("notifies subscribers and stops after unsubscribe", () => {
    const store = storeWith()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)

    store.setLauncherOpen(true)
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    store.setLauncherOpen(false)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe("closeWindow", () => {
  it("falls back focus to the topmost remaining window", () => {
    const store = storeWith()
    const first = open(store, "Files")
    const second = open(store, "Terminal")

    store.closeWindow(second)
    expect(store.getState().focusedWindowId).toBe(first)

    store.closeWindow(first)
    expect(store.getState().focusedWindowId).toBeNull()
    expect(store.getState().windows).toHaveLength(0)
  })

  it("leaves focus untouched when closing an unfocused window", () => {
    const store = storeWith()
    const first = open(store, "Files")
    const second = open(store, "Terminal")

    store.closeWindow(first)
    expect(store.getState().focusedWindowId).toBe(second)
  })

  it("cascades through child, grandchild and sibling modal windows", () => {
    const store = storeWith()
    const parent = open(store, "Parent")
    const child = open(store, "Child", { parentWindowId: parent })
    const grandchild = open(store, "Grandchild", { parentWindowId: child })
    const sibling = open(store, "Sibling", { parentWindowId: parent })
    const independent = open(store, "Independent")

    store.closeWindow(parent)

    const state = store.getState()
    expect(state.windows.map((window) => window.id)).toEqual([independent])
    expect(state.windows.some((window) => window.id === grandchild)).toBe(false)
    expect(state.windows.some((window) => window.id === sibling)).toBe(false)
    expect(state.focusedWindowId).toBe(independent)
  })
})

describe("minimize and restore", () => {
  it("moves focus to the topmost remaining window when the focused window minimizes", () => {
    const store = storeWith()
    const first = open(store, "Files")
    const second = open(store, "Terminal")

    store.minimizeWindow(second)

    expect(windowById(store, second).mode).toBe("minimized")
    expect(store.getState().focusedWindowId).toBe(first)

    store.restoreWindow(second)
    const restored = windowById(store, second)
    expect(restored.mode).toBe("normal")
    expect(store.getState().focusedWindowId).toBe(second)
    expect(restored.zIndex).toBeGreaterThan(windowById(store, first).zIndex)
  })

  it("clears focus when the only window is minimized", () => {
    const store = storeWith()
    const id = open(store, "Files")
    store.minimizeWindow(id)
    expect(store.getState().focusedWindowId).toBeNull()
  })
})

describe("maximize", () => {
  it("maximizes to the full bounds and restores the previous geometry", () => {
    const store = storeWith()
    const geometry = { x: 100, y: 80, width: 600, height: 400 }
    const id = open(store, "Files", { geometry })

    store.toggleMaximize(id)

    let window = windowById(store, id)
    expect(window.mode).toBe("maximized")
    expect(window.geometry).toEqual({ x: 0, y: 0, width: 1280, height: 800 })
    expect(window.restoreGeometry).toEqual(geometry)

    store.toggleMaximize(id)

    window = windowById(store, id)
    expect(window.mode).toBe("normal")
    expect(window.geometry).toEqual(geometry)
    expect(window.restoreGeometry).toBeUndefined()
  })
})

describe("snap", () => {
  it("snaps to each half with the configured window gap", () => {
    const store = storeWith()
    const geometry = { x: 120, y: 90, width: 640, height: 420 }
    const id = open(store, "Files", { geometry })

    store.snapWindow(id, "left-half")
    let window = windowById(store, id)
    expect(window.mode).toBe("snapped")
    expect(window.snapZone).toBe("left-half")
    expect(window.geometry).toEqual(snapZoneGeometry("left-half", store.bounds, 8))
    expect(window.restoreGeometry).toEqual(geometry)

    store.snapWindow(id, "right-half")
    window = windowById(store, id)
    expect(window.snapZone).toBe("right-half")
    expect(window.geometry).toEqual(snapZoneGeometry("right-half", store.bounds, 8))
    // Re-snapping keeps the original free geometry for later restoration.
    expect(window.restoreGeometry).toEqual(geometry)
  })

  it("unsnaps when moved and clamps free windows", () => {
    const store = storeWith()
    const id = open(store, "Files", { geometry: { x: 100, y: 100, width: 600, height: 400 } })
    store.snapWindow(id, "left-half")

    store.moveWindow(id, 200, 150)

    const window = windowById(store, id)
    expect(window.mode).toBe("normal")
    expect(window.snapZone).toBeUndefined()
    expect(window.restoreGeometry).toBeUndefined()
    expect(window.geometry.x).toBe(200)
    expect(window.geometry.y).toBe(150)
  })

  it("restores the pre-snap size when dragging a snapped window (known bug: keeps snapped size)", () => {
    const store = storeWith()
    const geometry = { x: 100, y: 100, width: 600, height: 400 }
    const id = open(store, "Files", { geometry })
    store.snapWindow(id, "left-half")

    store.moveWindow(id, 200, 150)

    const window = windowById(store, id)
    expect(window.geometry.width).toBe(geometry.width)
    expect(window.geometry.height).toBe(geometry.height)
  })

  it("restores pre-maximize size when a maximized window is dragged", () => {
    const store = storeWith()
    const geometry = { x: 100, y: 100, width: 600, height: 400 }
    const id = open(store, "Files", { geometry })
    store.toggleMaximize(id)

    store.moveWindow(id, 200, 150)

    const window = windowById(store, id)
    expect(window.mode).toBe("normal")
    expect(window.geometry).toEqual({ ...geometry, x: 200, y: 150 })
  })

  it("clamps free windows into the usable bounds", () => {
    const store = storeWith()
    const id = open(store, "Files", { geometry: { x: 0, y: 0, width: 600, height: 400 } })
    store.setBounds({ x: 0, y: 0, width: 1000, height: 700 })

    store.moveWindow(id, -500, -200)

    const window = windowById(store, id)
    expect(window.geometry.x).toBe(-300)
    expect(window.geometry.y).toBe(0)
  })
})

describe("setBounds", () => {
  it("reflows maximized, snapped, fullscreen and normal windows", () => {
    const store = storeWith()
    const normal = open(store, "Normal", { geometry: { x: 100, y: 100, width: 600, height: 400 } })
    const maximized = open(store, "Maximized", { geometry: { x: 50, y: 50, width: 500, height: 300 } })
    const snapped = open(store, "Snapped", { geometry: { x: 50, y: 50, width: 500, height: 300 } })
    const fullscreen = open(store, "Fullscreen", { geometry: { x: 50, y: 50, width: 500, height: 300 } })
    store.toggleMaximize(maximized)
    store.snapWindow(snapped, "left-half")
    store.setFullscreen(fullscreen, true)

    store.setBounds({ x: 0, y: 0, width: 500, height: 600 })

    expect(windowById(store, maximized).geometry).toEqual({ x: 0, y: 0, width: 500, height: 600 })
    expect(windowById(store, snapped).geometry).toEqual(
      snapZoneGeometry("left-half", { x: 0, y: 0, width: 500, height: 600 }, 8),
    )
    expect(windowById(store, fullscreen).geometry).toEqual({ x: 0, y: 0, width: 500, height: 600 })
    expect(windowById(store, normal).geometry.width).toBe(500)
  })
})

describe("tiling", () => {
  it("tiles a workspace in creation order and restores geometry when disabled", () => {
    const store = storeWith()
    const firstGeometry = { x: 20, y: 20, width: 400, height: 300 }
    const secondGeometry = { x: 60, y: 60, width: 360, height: 260 }
    const first = open(store, "Files", { geometry: firstGeometry })
    const second = open(store, "Terminal", { geometry: secondGeometry })

    store.setTiling("workspace-1", true)

    const firstTiled = windowById(store, first)
    const secondTiled = windowById(store, second)
    const expected = tileColumns([first, second], store.bounds, 8)
    expect(firstTiled.mode).toBe("tiled")
    expect(secondTiled.mode).toBe("tiled")
    expect(firstTiled.geometry).toEqual(expected.get(first))
    expect(secondTiled.geometry).toEqual(expected.get(second))
    expect(firstTiled.geometry.x).toBeLessThan(secondTiled.geometry.x)
    expect(firstTiled.restoreGeometry).toEqual(firstGeometry)
    expect(secondTiled.restoreGeometry).toEqual(secondGeometry)

    store.setTiling("workspace-1", false)

    expect(windowById(store, first).mode).toBe("normal")
    expect(windowById(store, first).geometry).toEqual(firstGeometry)
    expect(windowById(store, first).restoreGeometry).toBeUndefined()
    expect(windowById(store, second).geometry).toEqual(secondGeometry)
  })

  it("does not tile minimized windows or other workspaces", () => {
    const store = storeWith(2)
    const visible = open(store, "Files")
    const minimized = open(store, "Terminal")
    store.minimizeWindow(minimized)
    store.switchWorkspace("workspace-2")
    const elsewhere = open(store, "Elsewhere")
    store.switchWorkspace("workspace-1")

    store.setTiling("workspace-1", true)

    expect(windowById(store, visible).mode).toBe("tiled")
    expect(windowById(store, minimized).mode).toBe("minimized")
    expect(windowById(store, elsewhere).mode).toBe("normal")
  })
})

describe("workspaces", () => {
  it("creates, switches and moves windows between workspaces", () => {
    const store = storeWith(2)
    const first = open(store, "Files")
    store.switchWorkspace("workspace-2")
    expect(store.getState().focusedWindowId).toBeNull()
    const second = open(store, "Terminal")
    expect(store.getState().focusedWindowId).toBe(second)

    store.switchWorkspace("workspace-1")
    expect(store.getState().activeWorkspaceId).toBe("workspace-1")
    expect(store.getState().focusedWindowId).toBe(first)

    const focusId = store.createWorkspace("Focus")
    expect(store.getState().workspaces.at(-1)).toEqual({ id: focusId, name: "Focus", tiling: false })

    store.switchWorkspace(focusId)
    expect(store.getState().focusedWindowId).toBeNull()

    store.moveToWorkspace(first, focusId)
    expect(windowById(store, first).workspaceId).toBe(focusId)

    store.switchWorkspace("workspace-2")
    expect(store.getState().focusedWindowId).toBe(second)
  })

  it("ignores switching to an unknown workspace", () => {
    const store = storeWith(2)
    const before = store.getState()
    store.switchWorkspace("does-not-exist")
    expect(store.getState()).toBe(before)
  })

  it("removes a workspace, its windows and falls back to the last remaining workspace", () => {
    const store = storeWith(2)
    const keep = open(store, "Keep")
    store.switchWorkspace("workspace-2")
    const doomed = open(store, "Doomed")
    const removalId = store.createWorkspace("Temporary")
    store.moveToWorkspace(doomed, removalId)
    store.switchWorkspace(removalId)

    store.removeWorkspace(removalId)

    const state = store.getState()
    expect(state.workspaces.map((workspace) => workspace.id)).toEqual(["workspace-1", "workspace-2"])
    expect(state.activeWorkspaceId).toBe("workspace-2")
    expect(state.windows.map((window) => window.id)).toEqual([keep])
  })

  it("protects the last workspace", () => {
    const store = new DesktopStore(createInitialState({ workspaceCount: 1 }))
    const before = store.getState()
    store.removeWorkspace("workspace-1")
    expect(store.getState()).toBe(before)
    expect(store.getState().workspaces).toHaveLength(1)
  })

  it("clears focus when the active workspace is removed (known bug: stale focusedWindowId)", () => {
    const store = storeWith(2)
    store.switchWorkspace("workspace-2")
    const doomed = open(store, "Doomed")

    store.removeWorkspace("workspace-2")

    expect(store.getState().windows.some((window) => window.id === doomed)).toBe(false)
    expect(store.getState().focusedWindowId).not.toBe(doomed)
  })
})

describe("launcher", () => {
  it("sets and clears the launcher flag", () => {
    const store = storeWith()
    store.setLauncherOpen(true)
    expect(store.getState().launcherOpen).toBe(true)
    store.setLauncherOpen(false)
    expect(store.getState().launcherOpen).toBe(false)
  })
})

describe("notifications", () => {
  it("prepends unread notifications, marks them read and dismisses them", () => {
    const store = storeWith()
    const first = store.pushNotification({ appId: "system", title: "First", body: "Body" })
    const second = store.pushNotification({ appId: "files", title: "Second" })

    let notifications = store.getState().notifications
    expect(notifications.map((notification) => notification.id)).toEqual([second, first])
    expect(notifications[0]!.read).toBe(false)
    expect(typeof notifications[0]!.createdAt).toBe("number")

    const beforeRead = notifications
    store.markNotificationsRead()
    notifications = store.getState().notifications
    expect(notifications.every((notification) => notification.read)).toBe(true)
    expect(beforeRead[0]!.read).toBe(false)

    store.dismissNotification(second)
    expect(store.getState().notifications.map((notification) => notification.id)).toEqual([first])
  })

  it("caps the notification list at 100 newest entries", () => {
    const store = storeWith()
    for (let index = 0; index < 105; index += 1) {
      store.pushNotification({ appId: "system", title: `Notification ${index}` })
    }
    const notifications = store.getState().notifications
    expect(notifications).toHaveLength(100)
    expect(notifications[0]!.title).toBe("Notification 104")
    expect(notifications.at(-1)!.title).toBe("Notification 5")
  })
})

describe("immutability", () => {
  it("does not mutate snapshots returned by getState", () => {
    const store = storeWith()
    const before = store.getState()
    const id = open(store, "Files")
    store.snapWindow(id, "left-half")
    store.setLauncherOpen(true)

    expect(before.windows).toHaveLength(0)
    expect(before.focusedWindowId).toBeNull()
    expect(before.launcherOpen).toBe(false)
    expect(store.getState()).not.toBe(before)
  })
})
