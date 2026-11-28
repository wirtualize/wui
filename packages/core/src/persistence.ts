/**
 * Session persistence primitives. Adapters are supplied by the host so the
 * core stays environment-independent and multiple desktops remain isolated.
 */
import type { DesktopState, DesktopWindow } from "./window-state.js"
import { createInitialState } from "./window-state.js"

export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface SessionEnvelope {
  version: 1
  savedAt: number
  state: DesktopState
}

export const createMemoryStorage = (): StorageAdapter => {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  }
}

export const createWebStorage = (storage: Storage): StorageAdapter => ({
  getItem: (key) => {
    try {
      return storage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, value) => {
    try {
      storage.setItem(key, value)
    } catch {
      /* quota or privacy mode — session persistence is best effort */
    }
  },
  removeItem: (key) => {
    try {
      storage.removeItem(key)
    } catch {
      /* ignore */
    }
  },
})

/**
 * Serializes durable desktop state. Ephemeral UI state (launcher) is excluded.
 */
export const serializeSession = (state: DesktopState): string => {
  const envelope: SessionEnvelope = {
    version: 1,
    savedAt: Date.now(),
    state: {
      ...state,
      launcherOpen: false,
      windows: state.windows.map((window) => ({ ...window })),
    },
  }
  return JSON.stringify(envelope)
}

const isWindow = (value: unknown): value is DesktopWindow => {
  if (!value || typeof value !== "object") return false
  const window = value as Partial<DesktopWindow>
  return (
    typeof window.id === "string" &&
    typeof window.appId === "string" &&
    typeof window.title === "string" &&
    typeof window.workspaceId === "string" &&
    typeof window.geometry?.width === "number" &&
    typeof window.geometry?.height === "number" &&
    typeof window.geometry?.x === "number" &&
    typeof window.geometry?.y === "number"
  )
}

export interface RestoreResult {
  state: DesktopState
  restored: boolean
  warnings: string[]
}

/**
 * Tolerantly restores a session. Invalid windows are dropped rather than
 * crashing the desktop; unknown workspaces fall back to the first workspace.
 */
export const deserializeSession = (raw: string | null): RestoreResult => {
  const warnings: string[] = []
  if (!raw) return { state: createInitialState(), restored: false, warnings }
  try {
    const parsed = JSON.parse(raw) as Partial<SessionEnvelope>
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return { state: createInitialState(), restored: false, warnings: ["Unsupported session version."] }
    }
    const state = parsed.state
    if (!state || !Array.isArray(state.workspaces) || !state.workspaces.length) {
      return { state: createInitialState(), restored: false, warnings: ["Session has no workspaces."] }
    }
    const workspaces = state.workspaces.filter(
      (workspace) => typeof workspace?.id === "string" && typeof workspace.name === "string",
    )
    if (!workspaces.length) {
      return { state: createInitialState(), restored: false, warnings: ["Session workspaces are invalid."] }
    }
    const workspaceIds = new Set(workspaces.map((workspace) => workspace.id))
    const windows = (Array.isArray(state.windows) ? state.windows : []).filter((window) => {
      if (!isWindow(window)) {
        warnings.push("Dropped a malformed window.")
        return false
      }
      if (!workspaceIds.has(window.workspaceId)) {
        warnings.push(`Window "${window.title}" referenced a missing workspace.`)
        return false
      }
      return true
    })
    const activeWorkspaceId = workspaceIds.has(state.activeWorkspaceId)
      ? state.activeWorkspaceId
      : workspaces[0]!.id
    const focusedWindowId = windows.some((window) => window.id === state.focusedWindowId)
      ? state.focusedWindowId
      : null
    return {
      state: {
        ...createInitialState(),
        ...state,
        workspaces: workspaces.map((workspace) => ({ ...workspace, tiling: Boolean(workspace.tiling) })),
        windows,
        notifications: Array.isArray(state.notifications) ? state.notifications : [],
        activeWorkspaceId,
        focusedWindowId,
        launcherOpen: false,
        nextZIndex:
          typeof state.nextZIndex === "number"
            ? state.nextZIndex
            : Math.max(10, ...windows.map((window) => window.zIndex + 1)),
      },
      restored: true,
      warnings,
    }
  } catch {
    return { state: createInitialState(), restored: false, warnings: ["Session is not valid JSON."] }
  }
}
