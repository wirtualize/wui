import * as React from "react"
import { cn, Icon, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, ApplicationIcon } from "@wirtualize/wui"
import { useDesktop, useDesktopState, type DesktopApp } from "./desktop-provider"

export interface DockItemProps {
  app: DesktopApp
  running?: boolean
  minimized?: boolean
  active?: boolean
  onClick?: () => void
  className?: string
}

export function DockItem({ app, running, minimized, active, onClick, className }: DockItemProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${app.name}${active ? " (active)" : running ? " (running)" : ""}`}
          aria-pressed={active}
          onClick={onClick}
          data-slot="dock-item"
          data-running={running ? "true" : "false"}
          data-minimized={minimized ? "true" : "false"}
          className={cn("wui-dock-item wui-focus", className)}
        >
          <ApplicationIcon icon={app.icon} tone={app.tone ?? "primary"} size={40} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">
        {app.name}
        {running ? " · Running" : ""}
      </TooltipContent>
    </Tooltip>
  )
}

export interface DockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pinned application ids; defaults to every supplied app. */
  pinned?: string[]
  showLauncher?: boolean
  onOpenLauncher?: () => void
}

/**
 * Floating application dock. Running indicators and minimized state derive
 * from the desktop store; clicking a running app restores or focuses it.
 */
export function Dock({ pinned, showLauncher = true, onOpenLauncher, className, ...props }: DockProps) {
  const { apps, openApp, store } = useDesktop()
  const state = useDesktopState()
  const pinnedApps = pinned
    ? pinned.map((id) => apps.find((app) => app.id === id)).filter((app): app is DesktopApp => Boolean(app))
    : apps
  const minimizedWindows = state.windows.filter((window) => window.mode === "minimized")

  return (
    <TooltipProvider delayDuration={120}>
      <div
        role="toolbar"
        aria-label="Application dock"
        data-slot="dock"
        className={cn("wui-dock wui-chrome", className)}
        {...props}
      >
        {showLauncher ? (
          <button
            type="button"
            aria-label="Open application launcher"
            onClick={onOpenLauncher ?? (() => store.setLauncherOpen(true))}
            className="wui-dock-item wui-focus bg-surface-container/70 text-on-surface hover:bg-surface-container"
          >
            <Icon name="apps" size={22} />
          </button>
        ) : null}
        <span aria-hidden className="mx-0.5 h-8 w-px bg-outline-variant/60" />
        {pinnedApps.map((app) => {
          const appWindows = state.windows.filter((window) => window.appId === app.id)
          const active = state.windows.some(
            (window) =>
              window.appId === app.id &&
              window.workspaceId === state.activeWorkspaceId &&
              window.mode !== "minimized" &&
              state.focusedWindowId === window.id,
          )
          return (
            <DockItem
              key={app.id}
              app={app}
              running={appWindows.length > 0}
              minimized={appWindows.length > 0 && appWindows.every((window) => window.mode === "minimized")}
              active={active}
              onClick={() => {
                if (active) {
                  const focused = appWindows.find((window) => window.id === state.focusedWindowId)
                  if (focused) store.minimizeWindow(focused.id)
                  return
                }
                const restored = appWindows.find(
                  (window) =>
                    window.workspaceId === state.activeWorkspaceId && window.mode === "minimized",
                )
                if (restored) {
                  store.restoreWindow(restored.id)
                  return
                }
                const onWorkspace = appWindows.find(
                  (window) => window.workspaceId === state.activeWorkspaceId,
                )
                if (onWorkspace) {
                  store.focusWindow(onWorkspace.id)
                  return
                }
                openApp(app.id)
              }}
            />
          )
        })}
        {minimizedWindows.length > 0 ? (
          <>
            <span aria-hidden className="mx-0.5 h-8 w-px bg-outline-variant/60" />
            {minimizedWindows.slice(0, 4).map((window) => (
              <Tooltip key={window.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Restore ${window.title}`}
                    onClick={() => store.restoreWindow(window.id)}
                    className="wui-dock-item wui-focus bg-surface-container/60"
                    data-minimized="true"
                    data-running="true"
                  >
                    <Icon name={window.icon ?? "window"} size={20} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">{window.title}</TooltipContent>
              </Tooltip>
            ))}
          </>
        ) : null}
      </div>
    </TooltipProvider>
  )
}

export interface TaskbarProps extends React.HTMLAttributes<HTMLDivElement> {
  showLauncher?: boolean
}

/** Dense taskbar alternative to the floating dock for productivity layouts. */
export function Taskbar({ showLauncher = true, className, ...props }: TaskbarProps) {
  const { apps, openApp, store } = useDesktop()
  const state = useDesktopState()
  const windows = state.windows.filter(
    (window) => window.workspaceId === state.activeWorkspaceId && !window.parentWindowId,
  )
  return (
    <TooltipProvider delayDuration={120}>
      <div
        role="toolbar"
        aria-label="Taskbar"
        className={cn(
          "wui-chrome flex h-10 items-center gap-1 border-x-0 border-b-0 px-1.5",
          className,
        )}
        {...props}
      >
        {showLauncher ? (
          <button
            type="button"
            aria-label="Open application launcher"
            onClick={() => store.setLauncherOpen(true)}
            className="wui-focus grid size-8 place-items-center rounded-[var(--wui-radius-sm)] hover:bg-surface-container"
          >
            <Icon name="apps" size={18} />
          </button>
        ) : null}
        <span aria-hidden className="mx-1 h-6 w-px bg-outline-variant/60" />
        {windows.map((window) => {
          const app = apps.find((candidate) => candidate.id === window.appId)
          const focused = state.focusedWindowId === window.id
          return (
            <button
              key={window.id}
              type="button"
              onClick={() =>
                window.mode === "minimized" ? store.restoreWindow(window.id) : store.focusWindow(window.id)
              }
              aria-pressed={focused}
              className={cn(
                "wui-focus flex h-8 max-w-44 items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 text-body",
                focused
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container",
                window.mode === "minimized" && "opacity-70",
              )}
            >
              <Icon name={window.icon ?? app?.icon ?? "window"} size={16} />
              <span className="truncate">{window.title}</span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => openApp(apps[0]?.id ?? "")}
          className="wui-focus ml-auto flex h-7 items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 text-body-sm text-on-surface-variant hover:bg-surface-container"
          aria-label="Show desktop"
        >
          <Icon name="keyboard_double_arrow_down" size={16} />
        </button>
      </div>
    </TooltipProvider>
  )
}
