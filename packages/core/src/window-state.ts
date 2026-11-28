/**
 * Headless desktop state: windows, workspaces, focus, stacking and notifications.
 * Pure TypeScript — no React, no DOM. React bindings live in @wirtualize/wui-desktop.
 */
import {
  type Bounds,
  type Rect,
  type SnapZone,
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  clampRect,
  resizeRect,
  snapZoneGeometry,
} from "./geometry.js"

export type WindowMode = "normal" | "minimized" | "maximized" | "snapped" | "tiled" | "fullscreen"

export interface WindowGeometry extends Rect {}

export interface DesktopWindow {
  id: string
  appId: string
  title: string
  icon?: string
  workspaceId: string
  geometry: WindowGeometry
  mode: WindowMode
  zIndex: number
  snapZone?: SnapZone
  /** Geometry to restore to when leaving maximized/snapped/tiled/fullscreen. */
  restoreGeometry?: WindowGeometry
  /** Window-modal parent, if any. */
  parentWindowId?: string
  createdAt: number
}

export interface Workspace {
  id: string
  name: string
  tiling: boolean
}

export interface DesktopNotification {
  id: string
  appId: string
  title: string
  body?: string
  icon?: string
  createdAt: number
  read: boolean
}

export interface DesktopState {
  windows: DesktopWindow[]
  workspaces: Workspace[]
  notifications: DesktopNotification[]
  focusedWindowId: string | null
  activeWorkspaceId: string
  launcherOpen: boolean
  nextZIndex: number
}

export type WindowSpec = {
  appId: string
  title: string
  icon?: string
  geometry?: Partial<WindowGeometry>
  workspaceId?: string
  focused?: boolean
  parentWindowId?: string
  mode?: WindowMode
}

export const DEFAULT_WINDOW_WIDTH = 880
export const DEFAULT_WINDOW_HEIGHT = 560

let idCounter = 0
export const createId = (prefix: string): string => {
  idCounter += 1
  return `${prefix}-${idCounter}-${Math.random().toString(36).slice(2, 8)}`
}

export const createInitialState = (options: { workspaceCount?: number } = {}): DesktopState => {
  const count = Math.max(1, options.workspaceCount ?? 1)
  const workspaces: Workspace[] = Array.from({ length: count }, (_, index) => ({
    id: `workspace-${index + 1}`,
    name: `${index + 1}`,
    tiling: false,
  }))
  return {
    windows: [],
    workspaces,
    notifications: [],
    focusedWindowId: null,
    activeWorkspaceId: workspaces[0]!.id,
    launcherOpen: false,
    nextZIndex: 10,
  }
}

type Listener = () => void

/**
 * Observable desktop store. Framework-independent: React consumers wrap it
 * with useSyncExternalStore; other runtimes subscribe directly.
 */
export class DesktopStore {
  private state: DesktopState
  private listeners = new Set<Listener>()
  /** Supplied by the shell; keeps windows inside the usable canvas. */
  bounds: Bounds = { x: 0, y: 0, width: 1280, height: 800 }

  constructor(initial: DesktopState = createInitialState({ workspaceCount: 4 })) {
    this.state = initial
  }

  getState = (): DesktopState => this.state

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private set(updater: (state: DesktopState) => DesktopState): void {
    this.state = updater(this.state)
    for (const listener of this.listeners) listener()
  }

  private raise(windowId: string, state: DesktopState): DesktopState {
    const nextZ = state.nextZIndex + 1
    return {
      ...state,
      nextZIndex: nextZ,
      focusedWindowId: windowId,
      windows: state.windows.map((window) =>
        window.id === windowId ? { ...window, zIndex: nextZ, mode: unminimize(window) } : window,
      ),
    }
  }

  // ---------------------------------------------------------------- windows

  openWindow(spec: WindowSpec): string {
    const id = createId("win")
    const index = this.state.windows.length
    const width = spec.geometry?.width ?? DEFAULT_WINDOW_WIDTH
    const height = spec.geometry?.height ?? DEFAULT_WINDOW_HEIGHT
    const geometry: WindowGeometry = {
      width,
      height,
      x: spec.geometry?.x ?? Math.max(16, (this.bounds.width - width) / 2 + index * 28),
      y: spec.geometry?.y ?? Math.max(16, (this.bounds.height - height) / 2 - 24 + index * 24),
    }
    this.set((state) => {
      const window: DesktopWindow = {
        id,
        appId: spec.appId,
        title: spec.title,
        icon: spec.icon,
        workspaceId: spec.workspaceId ?? state.activeWorkspaceId,
        geometry,
        mode: spec.mode ?? "normal",
        zIndex: state.nextZIndex + 1,
        parentWindowId: spec.parentWindowId,
        createdAt: Date.now(),
      }
      return {
        ...this.raise(id, state),
        windows: [...state.windows, window],
      }
    })
    return id
  }

  closeWindow(windowId: string): void {
    this.set((state) => {
      const cascade = collectDescendants(state.windows, windowId).add(windowId)
      const windows = state.windows.filter((window) => !cascade.has(window.id))
      const focused =
        state.focusedWindowId && cascade.has(state.focusedWindowId)
          ? topmostWindow(windows, state.activeWorkspaceId)?.id ?? null
          : state.focusedWindowId
      return { ...state, windows, focusedWindowId: focused }
    })
  }

  focusWindow(windowId: string): void {
    this.set((state) => (state.focusedWindowId === windowId ? state : this.raise(windowId, state)))
  }

  moveWindow(windowId: string, x: number, y: number): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => {
        if (window.id !== windowId) return window
        // Unsnap while dragging; geometry becomes the new free rect.
        if (window.mode === "snapped" || window.mode === "maximized" || window.mode === "tiled") {
          const restore = window.restoreGeometry ?? window.geometry
          return {
            ...window,
            mode: "normal",
            snapZone: undefined,
            restoreGeometry: undefined,
            geometry: {
              ...restore,
              x,
              y,
            },
          }
        }
        return {
          ...window,
          geometry: clampRect({ ...window.geometry, x, y }, this.bounds),
        }
      }),
    }))
  }

  resizeWindow(windowId: string, geometry: Rect): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) =>
        window.id === windowId
          ? { ...window, mode: "normal", snapZone: undefined, geometry: clampRect(geometry, this.bounds) }
          : window,
      ),
    }))
  }

  /** rAF-coalesced edge resize for a window currently in a normal state. */
  resizeWindowByEdge(
    windowId: string,
    update: Parameters<typeof resizeRect>[0],
  ): void {
    const window = this.state.windows.find((candidate) => candidate.id === windowId)
    if (!window || window.mode === "minimized" || window.mode === "fullscreen") return
    this.resizeWindow(windowId, resizeRect({ ...update, startRect: window.geometry }))
  }

  minimizeWindow(windowId: string): void {
    this.set((state) => {
      const windows = state.windows.map((window) =>
        window.id === windowId ? { ...window, mode: "minimized" as const } : window,
      )
      const focused =
        state.focusedWindowId === windowId
          ? topmostWindow(windows, state.activeWorkspaceId, windowId)?.id ?? null
          : state.focusedWindowId
      return { ...state, windows, focusedWindowId: focused }
    })
  }

  restoreWindow(windowId: string): void {
    this.set((state) => this.raise(windowId, state))
  }

  toggleMaximize(windowId: string): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => {
        if (window.id !== windowId) return window
        if (window.mode === "maximized") {
          return {
            ...window,
            mode: "normal",
            geometry: window.restoreGeometry ?? window.geometry,
            restoreGeometry: undefined,
          }
        }
        return {
          ...window,
          mode: "maximized",
          restoreGeometry: window.restoreGeometry ?? window.geometry,
          geometry: snapZoneGeometry("maximize", this.bounds, 0),
        }
      }),
    }))
  }

  setFullscreen(windowId: string, fullscreen: boolean): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => {
        if (window.id !== windowId) return window
        if (fullscreen) {
          return {
            ...window,
            mode: "fullscreen",
            restoreGeometry: window.restoreGeometry ?? window.geometry,
            geometry: { x: 0, y: 0, width: this.bounds.width, height: this.bounds.height },
          }
        }
        return {
          ...window,
          mode: "normal",
          geometry: window.restoreGeometry ?? window.geometry,
          restoreGeometry: undefined,
        }
      }),
    }))
  }

  snapWindow(windowId: string, zone: SnapZone): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => {
        if (window.id !== windowId) return window
        return {
          ...window,
          mode: "snapped",
          snapZone: zone,
          restoreGeometry: window.mode === "normal" ? window.geometry : window.restoreGeometry,
          geometry: snapZoneGeometry(zone, this.bounds, WINDOW_GAP),
        }
      }),
    }))
  }

  setTitle(windowId: string, title: string): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => (window.id === windowId ? { ...window, title } : window)),
    }))
  }

  moveToWorkspace(windowId: string, workspaceId: string): void {
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) =>
        window.id === windowId ? { ...window, workspaceId } : window,
      ),
    }))
  }

  // ------------------------------------------------------------- workspaces

  switchWorkspace(workspaceId: string): void {
    this.set((state) => {
      if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) return state
      return {
        ...state,
        activeWorkspaceId: workspaceId,
        focusedWindowId: topmostWindow(state.windows, workspaceId)?.id ?? null,
      }
    })
  }

  createWorkspace(name?: string): string {
    const id = createId("workspace")
    this.set((state) => ({
      ...state,
      workspaces: [...state.workspaces, { id, name: name ?? `${state.workspaces.length + 1}`, tiling: false }],
    }))
    return id
  }

  removeWorkspace(workspaceId: string): void {
    this.set((state) => {
      if (state.workspaces.length <= 1) return state
      const workspaces = state.workspaces.filter((workspace) => workspace.id !== workspaceId)
      const activeWorkspaceId =
        state.activeWorkspaceId === workspaceId
          ? workspaces[workspaces.length - 1]!.id
          : state.activeWorkspaceId
      const windows = state.windows.filter(
        (window) => window.workspaceId !== workspaceId || window.mode === "fullscreen",
      )
      const focusedWindowId = windows.some((window) => window.id === state.focusedWindowId)
        ? state.focusedWindowId
        : topmostWindow(windows, activeWorkspaceId)?.id ?? null
      return {
        ...state,
        workspaces,
        activeWorkspaceId,
        focusedWindowId,
        windows,
      }
    })
  }

  setTiling(workspaceId: string, tiling: boolean): void {
    this.set((state) => ({
      ...state,
      workspaces: state.workspaces.map((workspace) =>
        workspace.id === workspaceId ? { ...workspace, tiling } : workspace,
      ),
      windows: applyTiling(state.windows, workspaceId, tiling, this.bounds),
    }))
  }

  setBounds(bounds: Bounds): void {
    this.bounds = bounds
    this.set((state) => ({
      ...state,
      windows: state.windows.map((window) => {
        switch (window.mode) {
          case "maximized":
            return { ...window, geometry: snapZoneGeometry("maximize", bounds, 0) }
          case "snapped":
            return {
              ...window,
              geometry: snapZoneGeometry(window.snapZone ?? "left-half", bounds, WINDOW_GAP),
            }
          case "fullscreen":
            return { ...window, geometry: { x: 0, y: 0, width: bounds.width, height: bounds.height } }
          default:
            return { ...window, geometry: clampRect(window.geometry, bounds) }
        }
      }),
    }))
  }

  // ------------------------------------------------------------ launcher UI

  setLauncherOpen(open: boolean): void {
    this.set((state) => ({ ...state, launcherOpen: open }))
  }

  // -------------------------------------------------------- notifications

  pushNotification(notification: Omit<DesktopNotification, "id" | "createdAt" | "read">): string {
    const id = createId("notif")
    this.set((state) => ({
      ...state,
      notifications: [
        { ...notification, id, createdAt: Date.now(), read: false },
        ...state.notifications,
      ].slice(0, 100),
    }))
    return id
  }

  markNotificationsRead(): void {
    this.set((state) => ({
      ...state,
      notifications: state.notifications.map((notification) => ({ ...notification, read: true })),
    }))
  }

  dismissNotification(id: string): void {
    this.set((state) => ({
      ...state,
      notifications: state.notifications.filter((notification) => notification.id !== id),
    }))
  }
}

const WINDOW_GAP = 8

const unminimize = (window: DesktopWindow): WindowMode =>
  window.mode === "minimized" ? "normal" : window.mode

const topmostWindow = (
  windows: DesktopWindow[],
  workspaceId: string,
  excludeId?: string,
): DesktopWindow | null => {
  const candidates = windows
    .filter(
      (window) =>
        window.workspaceId === workspaceId &&
        window.mode !== "minimized" &&
        window.id !== excludeId &&
        !window.parentWindowId,
    )
    .sort((a, b) => b.zIndex - a.zIndex)
  return candidates[0] ?? null
}

const collectDescendants = (windows: DesktopWindow[], rootId: string): Set<string> => {
  const result = new Set<string>()
  const queue = [rootId]
  while (queue.length) {
    const current = queue.pop()!
    for (const window of windows) {
      if (window.parentWindowId === current && !result.has(window.id)) {
        result.add(window.id)
        queue.push(window.id)
      }
    }
  }
  return result
}

/**
 * Applies or removes automatic column tiling for one workspace.
 */
const applyTiling = (
  windows: DesktopWindow[],
  workspaceId: string,
  enabled: boolean,
  bounds: Bounds,
): DesktopWindow[] => {
  const inWorkspace = windows.filter(
    (window) => window.workspaceId === workspaceId && window.mode !== "minimized",
  )
  if (!enabled) {
    return windows.map((window) => {
      if (window.mode !== "tiled") return window
      return {
        ...window,
        mode: "normal",
        geometry: window.restoreGeometry ?? window.geometry,
        restoreGeometry: undefined,
      }
    })
  }
  const order = inWorkspace.sort((a, b) => a.createdAt - b.createdAt).map((window) => window.id)
  const layout = tileColumns(order, bounds, WINDOW_GAP)
  return windows.map((window) => {
    const geometry = layout.get(window.id)
    if (!geometry || window.workspaceId !== workspaceId || window.mode === "minimized") return window
    return {
      ...window,
      mode: "tiled",
      restoreGeometry: window.restoreGeometry ?? window.geometry,
      geometry,
    }
  })
}

/**
 * Equal-width column tiling (COSMIC-style auto-tiler default).
 */
export const tileColumns = (
  ids: string[],
  bounds: Bounds,
  gap: number,
): Map<string, Rect> => {
  const layout = new Map<string, Rect>()
  const count = ids.length
  if (!count) return layout
  const width = (bounds.width - gap * (count + 1)) / count
  ids.forEach((id, index) => {
    layout.set(id, {
      x: bounds.x + gap + index * (width + gap),
      y: bounds.y + gap,
      width,
      height: bounds.height - gap * 2,
    })
  })
  return layout
}

/**
 * Row tiling for portrait or stacked workspaces.
 */
export const tileRows = (ids: string[], bounds: Bounds, gap: number): Map<string, Rect> => {
  const layout = new Map<string, Rect>()
  const count = ids.length
  if (!count) return layout
  const height = (bounds.height - gap * (count + 1)) / count
  ids.forEach((id, index) => {
    layout.set(id, {
      x: bounds.x + gap,
      y: bounds.y + gap + index * (height + gap),
      width: bounds.width - gap * 2,
      height,
    })
  })
  return layout
}

export const DEFAULT_MIN_WINDOW_WIDTH = MIN_WINDOW_WIDTH
export const DEFAULT_MIN_WINDOW_HEIGHT = MIN_WINDOW_HEIGHT
