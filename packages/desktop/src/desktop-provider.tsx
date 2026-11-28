import * as React from "react"
import {
  DesktopStore,
  createInitialState,
  createWebStorage,
  deserializeSession,
  serializeSession,
  dispatchKeyEvent,
  DEFAULT_KEYMAP,
  type DensityMode,
  type EffectsProfile,
  type KeymapDefinition,
  type StorageAdapter,
  type WindowSpec,
} from "@wirtualize/wui-core"
import {
  ThemeProvider,
  useControllableState,
  type ContrastMode,
  type IconName,
  type ThemePreference,
} from "@wirtualize/wui"

export type WallpaperVariant = "aurora" | "dune" | "meadow" | "graphite"

export interface DesktopAppearance {
  theme: ThemePreference
  density: DensityMode
  effects: EffectsProfile
  contrast: ContrastMode
  wallpaper: WallpaperVariant
}

export const DEFAULT_APPEARANCE: DesktopAppearance = {
  theme: "dark",
  density: "comfortable",
  effects: "rich",
  contrast: "normal",
  wallpaper: "aurora",
}

export interface DesktopAppProps {
  windowId: string
}

export interface DesktopApp {
  id: string
  name: string
  icon: IconName
  description?: string
  category?: string
  keywords?: string[]
  tone?: "neutral" | "primary" | "secondary" | "tertiary" | "success" | "warning" | "error"
  defaultSize?: { width: number; height: number }
  singleton?: boolean
  component: React.ComponentType<DesktopAppProps>
}

export interface DesktopPersistence {
  /** Namespace for session and appearance keys. Use a unique key per desktop. */
  key: string
  storage?: StorageAdapter
}

export interface DesktopProviderProps {
  children: React.ReactNode
  apps?: DesktopApp[]
  initialWindows?: WindowSpec[]
  workspaceCount?: number
  initialWorkspaceId?: string
  appearance?: Partial<DesktopAppearance>
  defaultAppearance?: Partial<DesktopAppearance>
  onAppearanceChange?: (appearance: DesktopAppearance) => void
  persistence?: DesktopPersistence
  keymap?: KeymapDefinition
  className?: string
  style?: React.CSSProperties
  /** Set false to let the host own keyboard dispatch. */
  enableShortcuts?: boolean
  onShortcut?: (action: string, event: KeyboardEvent) => boolean | void
}

export interface DesktopContextValue {
  store: DesktopStore
  state: ReturnType<DesktopStore["getState"]>
  apps: DesktopApp[]
  appearance: DesktopAppearance
  setAppearance: (next: Partial<DesktopAppearance>) => void
  openApp: (appId: string) => string | null
  workspaceCount: number
  shortcuts: KeymapDefinition
  enableShortcuts: boolean
  onShortcut?: (action: string, event: KeyboardEvent) => boolean | void
}

const DesktopContext = React.createContext<DesktopContextValue | null>(null)

export const useDesktop = (): DesktopContextValue => {
  const context = React.useContext(DesktopContext)
  if (!context) throw new Error("useDesktop must be used inside <DesktopProvider> or <Desktop>")
  return context
}

export const useDesktopState = () => {
  const { store } = useDesktop()
  return React.useSyncExternalStore(store.subscribe, store.getState, store.getState)
}

export const useDesktopWindow = (windowId: string) => {
  const state = useDesktopState()
  return state.windows.find((window) => window.id === windowId) ?? null
}

const resolveStorage = (persistence?: DesktopPersistence): StorageAdapter | null => {
  if (!persistence) return null
  if (persistence.storage) return persistence.storage
  if (typeof window === "undefined") return null
  return createWebStorage(window.localStorage)
}

export function DesktopProvider({
  children,
  apps = [],
  initialWindows = [],
  workspaceCount = 4,
  initialWorkspaceId,
  appearance: controlledAppearance,
  defaultAppearance,
  onAppearanceChange,
  persistence,
  keymap,
  className,
  style,
  enableShortcuts = true,
  onShortcut,
}: DesktopProviderProps) {
  const storage = React.useMemo(() => resolveStorage(persistence), [persistence])
  const sessionKey = persistence ? `${persistence.key}:session` : null
  const appearanceKey = persistence ? `${persistence.key}:appearance` : null

  const [store] = React.useState(() => {
    const base = createInitialState({ workspaceCount })
    let restored = false
    if (storage && sessionKey) {
      const result = deserializeSession(storage.getItem(sessionKey))
      if (result.restored) {
        base.windows = result.state.windows
        base.workspaces = result.state.workspaces
        base.notifications = result.state.notifications
        base.focusedWindowId = result.state.focusedWindowId
        base.activeWorkspaceId = result.state.activeWorkspaceId
        base.nextZIndex = result.state.nextZIndex
        restored = true
      }
    }
    const desktop = new DesktopStore(base)
    if (initialWorkspaceId && base.workspaces.some((workspace) => workspace.id === initialWorkspaceId)) {
      desktop.switchWorkspace(initialWorkspaceId)
    }
    if (!restored) {
      for (const window of initialWindows) desktop.openWindow(window)
    }
    return desktop
  })

  const state = React.useSyncExternalStore(store.subscribe, store.getState, store.getState)

  const storedAppearance = React.useMemo(() => {
    if (!storage || !appearanceKey) return {}
    try {
      return JSON.parse(storage.getItem(appearanceKey) ?? "{}") as Partial<DesktopAppearance>
    } catch {
      return {}
    }
  }, [storage, appearanceKey])

  const [appearanceState, setAppearanceState] = React.useState<DesktopAppearance>({
    ...DEFAULT_APPEARANCE,
    ...storedAppearance,
    ...defaultAppearance,
  })

  React.useEffect(() => {
    if (!controlledAppearance) return
    setAppearanceState((current) => ({ ...current, ...controlledAppearance }))
  }, [controlledAppearance])

  const setAppearance = React.useCallback(
    (next: Partial<DesktopAppearance>) => {
      setAppearanceState((current) => {
        const merged = { ...current, ...next }
        onAppearanceChange?.(merged)
        return merged
      })
    },
    [onAppearanceChange],
  )

  const shortcuts = React.useMemo(() => ({ ...DEFAULT_KEYMAP, ...keymap }), [keymap])

  // Persist session and appearance, debounced. Initial pointer-drag frames are
  // not written because gestures commit once on pointer-up.
  React.useEffect(() => {
    if (!storage || !sessionKey) return
    let timer = 0
    return store.subscribe(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        storage.setItem(sessionKey, serializeSession(store.getState()))
      }, 700)
    })
  }, [store, storage, sessionKey])

  React.useEffect(() => {
    if (!storage || !appearanceKey) return
    storage.setItem(appearanceKey, JSON.stringify(appearanceState))
  }, [storage, appearanceKey, appearanceState])

  const openApp = React.useCallback(
    (appId: string): string | null => {
      const app = apps.find((candidate) => candidate.id === appId)
      if (!app) return null
      if (app.singleton) {
        const existing = store.getState().windows.find((window) => window.appId === appId)
        if (existing) {
          if (existing.workspaceId !== store.getState().activeWorkspaceId) {
            store.switchWorkspace(existing.workspaceId)
          }
          store.restoreWindow(existing.id)
          return existing.id
        }
      }
      return store.openWindow({
        appId: app.id,
        title: app.name,
        icon: app.icon,
        geometry: app.defaultSize
          ? { width: app.defaultSize.width, height: app.defaultSize.height }
          : undefined,
      })
    },
    [apps, store],
  )

  const value = React.useMemo<DesktopContextValue>(
    () => ({
      store,
      state,
      apps,
      appearance: appearanceState,
      setAppearance,
      openApp,
      workspaceCount,
      shortcuts,
      enableShortcuts,
      onShortcut,
    }),
    [
      store,
      state,
      apps,
      appearanceState,
      setAppearance,
      openApp,
      workspaceCount,
      shortcuts,
      enableShortcuts,
      onShortcut,
    ],
  )

  return (
    <DesktopContext.Provider value={value}>
      <ThemeProvider
        theme={appearanceState.theme}
        density={appearanceState.density}
        effects={appearanceState.effects}
        contrast={appearanceState.contrast}
        className={className}
        style={{
          "--wui-chrome-tint":
              appearanceState.effects === "rich"
                ? "var(--wui-primary-container)"
                : "transparent",
          ...style,
        } as React.CSSProperties}
      >
        {children}
      </ThemeProvider>
    </DesktopContext.Provider>
  )
}

/**
 * Handles a desktop-scoped keyboard event. Returns true when the action was
 * consumed. Hosts that own their own shortcut layer can call this directly.
 */
export function handleDesktopShortcut(
  event: React.KeyboardEvent | KeyboardEvent,
  context: Pick<DesktopContextValue, "store" | "shortcuts" | "onShortcut">,
): boolean {
  const result = dispatchKeyEvent(event as KeyboardEvent, context.shortcuts, {
    allowInEditable: ["command-launcher", "dismiss"],
  })
  if (!result) return false
  if (context.onShortcut?.(result.action, event as KeyboardEvent)) {
    event.preventDefault()
    return true
  }
  const { store } = context
  const state = store.getState()
  const focused = state.focusedWindowId
  switch (result.action) {
    case "command-launcher":
      store.setLauncherOpen(!state.launcherOpen)
      break
    case "close-window":
      if (focused) store.closeWindow(focused)
      break
    case "snap-left":
      if (focused) store.snapWindow(focused, "left-half")
      break
    case "snap-right":
      if (focused) store.snapWindow(focused, "right-half")
      break
    case "toggle-maximize":
      if (focused) store.toggleMaximize(focused)
      break
    case "toggle-fullscreen":
      if (focused) {
        const window = state.windows.find((candidate) => candidate.id === focused)
        store.setFullscreen(focused, window?.mode !== "fullscreen")
      }
      break
    case "switch-window":
    case "toggle-overview":
      window.dispatchEvent(new CustomEvent("wui:task-switcher", { detail: { open: true } }))
      break
    case "dismiss":
      if (state.launcherOpen) store.setLauncherOpen(false)
      else window.dispatchEvent(new CustomEvent("wui:task-switcher", { detail: { open: false } }))
      break
    default: {
      const workspaceMatch = result.action.match(/^workspace-(\d)$/)
      if (workspaceMatch) {
        const workspace = state.workspaces[Number(workspaceMatch[1]) - 1]
        if (workspace) store.switchWorkspace(workspace.id)
      }
    }
  }
  if (result.preventDefault) event.preventDefault()
  return true
}
