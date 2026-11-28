import * as React from "react"
import { cn, useWuiTheme } from "@wirtualize/wui"
import {
  DesktopProvider,
  handleDesktopShortcut,
  useDesktop,
  useDesktopState,
  type DesktopProviderProps,
} from "./desktop-provider"
import { Window } from "./window"
import { Dock, type DockProps } from "./dock"
import { SystemPanel, TaskSwitcher, type SystemPanelProps } from "./panel"
import { ApplicationLauncher } from "./launcher"
import { Wallpaper } from "./wallpaper"
import { DesktopContextMenu } from "./context-menu"

/**
 * Renders the windows of the active workspace. Modal windows get a scrim and
 * are kept above their parent; minimized windows stay mounted but inert.
 */
export function WindowManager() {
  const { apps } = useDesktop()
  const state = useDesktopState()
  const activeWindows = state.windows.filter(
    (window) => window.workspaceId === state.activeWorkspaceId,
  )
  const hasModal = activeWindows.some((window) => Boolean(window.parentWindowId))

  return (
    <>
      {hasModal ? (
        <div
          aria-hidden
          className="absolute inset-0 z-[1] bg-scrim/40"
          onPointerDown={() => {
            /* scrim clicks intentionally do not close destructive modals */
          }}
        />
      ) : null}
      {activeWindows.map((desktopWindow) => {
        const app = apps.find((candidate) => candidate.id === desktopWindow.appId)
        return (
          <Window
            key={desktopWindow.id}
            window={desktopWindow}
            appName={app?.name}
            appIcon={desktopWindow.icon ?? app?.icon}
            appContent={
              app ? <app.component windowId={desktopWindow.id} /> : undefined
            }
          />
        )
      })}
    </>
  )
}

export interface DesktopProps extends Omit<DesktopProviderProps, "children"> {
  showPanel?: boolean
  showDock?: boolean
  showLauncher?: boolean
  showTaskSwitcher?: boolean
  showContextMenu?: boolean
  panelProps?: SystemPanelProps
  dockProps?: DockProps
  canvasClassName?: string
  /** Focus the desktop root on mount so scoped shortcuts work immediately. */
  autoFocus?: boolean
  children?: React.ReactNode
}

/**
 * Complete desktop surface: wallpaper, workspace canvas, windows, system panel,
 * dock and overlays. Every desktop owns an isolated store and scoped theme.
 */
export function Desktop({
  showPanel = true,
  showDock = true,
  showLauncher = true,
  showTaskSwitcher = true,
  showContextMenu = true,
  panelProps,
  dockProps,
  canvasClassName,
  autoFocus = false,
  children,
  className,
  ...providerProps
}: DesktopProps) {
  return (
    <DesktopProvider {...providerProps} className={cn("h-full w-full", className)}>
      <DesktopSurface
        showPanel={showPanel}
        showDock={showDock}
        showLauncher={showLauncher}
        showTaskSwitcher={showTaskSwitcher}
        showContextMenu={showContextMenu}
        panelProps={panelProps}
        dockProps={dockProps}
        canvasClassName={canvasClassName}
        autoFocus={autoFocus}
      >
        {children}
      </DesktopSurface>
    </DesktopProvider>
  )
}

interface DesktopSurfaceProps {
  showPanel: boolean
  showDock: boolean
  showLauncher: boolean
  showTaskSwitcher: boolean
  showContextMenu: boolean
  panelProps?: SystemPanelProps
  dockProps?: DockProps
  canvasClassName?: string
  /** Focus the desktop root on mount so scoped shortcuts work immediately. */
  autoFocus?: boolean
  children?: React.ReactNode
}

function DesktopSurface({
  showPanel,
  showDock,
  showLauncher,
  showTaskSwitcher,
  showContextMenu,
  panelProps,
  dockProps,
  canvasClassName,
  autoFocus,
  children,
}: DesktopSurfaceProps) {
  const { store, appearance, shortcuts, enableShortcuts, onShortcut } = useDesktop()
  const state = useDesktopState()
  const { resolvedTheme } = useWuiTheme()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLDivElement>(null)
  const activeWorkspace = state.workspaces.find((workspace) => workspace.id === state.activeWorkspaceId)

  React.useEffect(() => {
    if (autoFocus) rootRef.current?.focus({ preventScroll: true })
  }, [autoFocus])

  const launcherWasOpen = React.useRef(false)
  React.useEffect(() => {
    if (launcherWasOpen.current && !state.launcherOpen) {
      // Dialog focus restoration has no trigger when the launcher was opened
      // from a shortcut. Run after Radix restores focus so desktop shortcuts
      // remain alive.
      requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }))
    }
    launcherWasOpen.current = state.launcherOpen
  }, [state.launcherOpen])

  // Measure the usable workspace area (below the panel, above the dock) and
  // keep the headless store's bounds in sync. This drives snapping and tiling.
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof ResizeObserver === "undefined") return
    const update = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        store.setBounds({ x: 0, y: 0, width: rect.width, height: rect.height })
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [store, showPanel, showDock])

  React.useEffect(() => {
    if (!enableShortcuts) return
    const listener = (event: KeyboardEvent) => {
      const root = rootRef.current
      if (!root) return
      const target = event.target as Node | null
      if (target && !root.contains(target)) return
      const handled = handleDesktopShortcut(event, { store, shortcuts, onShortcut })
      if (handled && event.cancelable) event.preventDefault()
    }
    document.addEventListener("keydown", listener)
    return () => document.removeEventListener("keydown", listener)
  }, [enableShortcuts, store, shortcuts, onShortcut])

  const canvas = (
    <div
      ref={canvasRef}
      data-desktop-canvas
      role="region"
      aria-label={`Workspace ${activeWorkspace?.name ?? "1"}`}
      className={cn("absolute inset-x-0 top-[var(--wui-space-panel-height)]", canvasClassName)}
      style={{
        bottom: showDock
          ? "calc(var(--wui-space-dock-height) + var(--wui-space-dock-margin) + var(--wui-space-gutter-md))"
          : "var(--wui-space-gutter-md)",
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) rootRef.current?.focus({ preventScroll: true })
      }}
    >
      <div
        key={state.activeWorkspaceId}
        className="wui-workspace-canvas relative size-full"
        style={{ perspective: "1200px" }}
      >
        <WindowManager />
        {children}
      </div>
    </div>
  )

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="desktop"
      data-desktop-theme={resolvedTheme}
      className="relative isolate size-full overflow-hidden bg-surface text-on-surface outline-none"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) rootRef.current?.focus({ preventScroll: true })
      }}
    >
      <Wallpaper variant={appearance.wallpaper} />
      {showContextMenu ? (
        <DesktopContextMenu onOpenLauncher={() => store.setLauncherOpen(true)}>
          {canvas}
        </DesktopContextMenu>
      ) : (
        canvas
      )}
      {showPanel ? <SystemPanel {...panelProps} /> : null}
      {showDock ? <Dock {...dockProps} /> : null}
      {showLauncher ? <ApplicationLauncher /> : null}
      {showTaskSwitcher ? <TaskSwitcher /> : null}
    </div>
  )
}
