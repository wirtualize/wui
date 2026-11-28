import { describe, expect, it } from "vitest"
import {
  DesktopStore,
  type DesktopState,
  type DesktopWindow,
  type SessionEnvelope,
  createInitialState,
  createMemoryStorage,
  deserializeSession,
  serializeSession,
} from "../index"

const makeWindow = (overrides: Partial<DesktopWindow> = {}): DesktopWindow => ({
  id: "win-1",
  appId: "files",
  title: "Files",
  workspaceId: "workspace-1",
  geometry: { x: 10, y: 10, width: 400, height: 300 },
  mode: "normal",
  zIndex: 11,
  createdAt: 1,
  ...overrides,
})

const envelope = (state: unknown, version = 1): string =>
  JSON.stringify({ version, savedAt: 1234, state })

const parseEnvelope = (raw: string): SessionEnvelope => JSON.parse(raw) as SessionEnvelope

describe("serializeSession", () => {
  it("excludes ephemeral launcher state from the envelope", () => {
    const state: DesktopState = { ...createInitialState(), launcherOpen: true }
    const raw = serializeSession(state)
    const parsed = parseEnvelope(raw)

    expect(parsed.version).toBe(1)
    expect(typeof parsed.savedAt).toBe("number")
    expect(parsed.state.launcherOpen).toBe(false)
    expect(state.launcherOpen).toBe(true)
  })

  it("does not mutate the supplied state", () => {
    const store = new DesktopStore(createInitialState({ workspaceCount: 2 }))
    store.openWindow({ appId: "files", title: "Files" })
    const state = store.getState()
    const snapshot = JSON.stringify(state)

    serializeSession(state)

    expect(JSON.stringify(state)).toBe(snapshot)
  })

  it("copies window objects into the serialized envelope", () => {
    const state = { ...createInitialState(), windows: [makeWindow()] }
    const parsed = parseEnvelope(serializeSession(state))
    expect(parsed.state.windows[0]).toEqual(makeWindow())
    expect(parsed.state.windows[0]).not.toBe(state.windows[0])
  })
})

describe("deserializeSession round trip", () => {
  it("restores windows, workspaces, focus and stacking", () => {
    const store = new DesktopStore(createInitialState({ workspaceCount: 3 }))
    const first = store.openWindow({
      appId: "files",
      title: "Files",
      geometry: { x: 40, y: 50, width: 600, height: 400 },
    })
    store.switchWorkspace("workspace-2")
    const second = store.openWindow({ appId: "terminal", title: "Terminal" })
    store.focusWindow(first)

    const original = store.getState()
    const result = deserializeSession(serializeSession(original))

    expect(result.restored).toBe(true)
    expect(result.warnings).toEqual([])
    expect(result.state).toEqual(original)
    expect(result.state.windows.map((window) => window.id)).toEqual([first, second])
    expect(result.state.focusedWindowId).toBe(first)
  })

  it("forces launcher closed on restore", () => {
    const state = { ...createInitialState(), launcherOpen: true }
    const result = deserializeSession(envelope(state))
    expect(result.restored).toBe(true)
    expect(result.state.launcherOpen).toBe(false)
  })
})

describe("deserializeSession fallbacks", () => {
  it("returns initial state for null and malformed input", () => {
    for (const raw of [null, "", "{not json"]) {
      const result = deserializeSession(raw)
      expect(result.restored).toBe(false)
      expect(result.state).toEqual(createInitialState())
    }
    expect(deserializeSession("{not json").warnings).toEqual(["Session is not valid JSON."])
  })

  it("rejects unsupported versions", () => {
    const state = { ...createInitialState(), windows: [makeWindow()] }
    for (const raw of [envelope(state, 2), JSON.stringify({ savedAt: 1, state })]) {
      const result = deserializeSession(raw)
      expect(result.restored).toBe(false)
      expect(result.state.windows).toEqual([])
      expect(result.warnings).toEqual(["Unsupported session version."])
    }
  })

  it("rejects a session without usable workspaces", () => {
    const missing = deserializeSession(envelope({ ...createInitialState(), workspaces: [] }))
    expect(missing.restored).toBe(false)
    expect(missing.warnings).toEqual(["Session has no workspaces."])

    const invalid = deserializeSession(
      envelope({ ...createInitialState(), workspaces: [{ id: 1, name: null }] }),
    )
    expect(invalid.restored).toBe(false)
    expect(invalid.warnings).toEqual(["Session workspaces are invalid."])
  })

  it("drops windows that reference a missing workspace", () => {
    const orphan = makeWindow({ id: "orphan", workspaceId: "ghost" })
    const valid = makeWindow({ id: "valid" })
    const result = deserializeSession(
      envelope({
        ...createInitialState(),
        windows: [orphan, valid],
        focusedWindowId: orphan.id,
        nextZIndex: 20,
      }),
    )

    expect(result.restored).toBe(true)
    expect(result.state.windows.map((window) => window.id)).toEqual(["valid"])
    expect(result.state.focusedWindowId).toBeNull()
    expect(result.warnings).toContain('Window "Files" referenced a missing workspace.')
  })

  it("drops malformed windows without dropping valid siblings", () => {
    const valid = makeWindow({ id: "valid" })
    const missingGeometry = { ...makeWindow({ id: "geometry" }) } as Record<string, unknown>
    missingGeometry.geometry = { width: 10, height: 10, x: 0 }
    const result = deserializeSession(
      envelope({
        ...createInitialState(),
        windows: [null, { id: 4, appId: "files" }, missingGeometry, valid],
        nextZIndex: 20,
      }),
    )

    expect(result.state.windows.map((window) => window.id)).toEqual(["valid"])
    expect(result.warnings.filter((warning) => warning === "Dropped a malformed window.")).toHaveLength(3)
  })

  it("falls back to the first workspace and clears missing focus", () => {
    const state = {
      ...createInitialState({ workspaceCount: 2 }),
      activeWorkspaceId: "ghost",
      focusedWindowId: "ghost-window",
    }
    const result = deserializeSession(envelope(state))
    expect(result.state.activeWorkspaceId).toBe("workspace-1")
    expect(result.state.focusedWindowId).toBeNull()
  })

  it("keeps a valid active workspace and focus", () => {
    const window = makeWindow()
    const state = {
      ...createInitialState({ workspaceCount: 2 }),
      windows: [window],
      activeWorkspaceId: "workspace-2",
      focusedWindowId: window.id,
    }
    const result = deserializeSession(envelope(state))
    expect(result.state.activeWorkspaceId).toBe("workspace-2")
    expect(result.state.focusedWindowId).toBe(window.id)
  })

  it("recomputes a missing nextZIndex from window stacking", () => {
    const low = makeWindow({ id: "low", zIndex: 3 })
    const high = makeWindow({ id: "high", zIndex: 20 })
    const legacy = {
      ...createInitialState(),
      windows: [low, high],
      activeWorkspaceId: "workspace-1",
      focusedWindowId: high.id,
      nextZIndex: undefined,
    }
    const result = deserializeSession(envelope(legacy))
    expect(result.state.nextZIndex).toBe(21)
  })

  it("never recomputes nextZIndex below the initial floor", () => {
    const legacy = {
      ...createInitialState(),
      windows: [makeWindow({ zIndex: 2 })],
      activeWorkspaceId: "workspace-1",
      focusedWindowId: null,
      nextZIndex: undefined,
    }
    expect(deserializeSession(envelope(legacy)).state.nextZIndex).toBe(10)
  })

  it("coerces workspace tiling to a boolean and repairs notifications", () => {
    const state = {
      ...createInitialState(),
      workspaces: [{ id: "workspace-1", name: "1", tiling: "yes" }],
      notifications: "not-an-array",
    }
    const result = deserializeSession(envelope(state))
    expect(result.state.workspaces[0]!.tiling).toBe(true)
    expect(result.state.notifications).toEqual([])
  })
})

describe("createMemoryStorage", () => {
  it("stores, reads and removes values", () => {
    const storage = createMemoryStorage()
    expect(storage.getItem("missing")).toBeNull()
    storage.setItem("key", "value")
    expect(storage.getItem("key")).toBe("value")
    storage.removeItem("key")
    expect(storage.getItem("key")).toBeNull()
  })
})
