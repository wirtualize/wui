import * as React from "react"
import {
  cn,
  Icon,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
  Switch,
  Badge,
  EmptyState,
  formatClock,
  formatDate,
  formatRelativeTime,
} from "@wirtualize/wui"
import {
  useDesktop,
  useDesktopState,
} from "./desktop-provider"
import { wallpaperVariants } from "./wallpaper"

// ------------------------------------------------------------ WorkspaceSwitcher

export function WorkspaceSwitcher({ compact = false }: { compact?: boolean }) {
  const { store, workspaceCount } = useDesktop()
  const state = useDesktopState()
  return (
    <div
      role="group"
      aria-label="Workspaces"
      className="flex items-center gap-0.5 rounded-[var(--wui-radius-sm)] bg-surface-container/50 p-0.5"
    >
      {state.workspaces.slice(0, 9).map((workspace, index) => {
        const active = workspace.id === state.activeWorkspaceId
        const count = state.windows.filter(
          (window) => window.workspaceId === workspace.id && window.mode !== "minimized",
        ).length
        return (
          <button
            key={workspace.id}
            type="button"
            aria-label={`Workspace ${workspace.name}${count ? `, ${count} windows` : ""}`}
            aria-pressed={active}
            onClick={() => store.switchWorkspace(workspace.id)}
            className={cn(
              "wui-focus relative flex h-6 min-w-6 items-center justify-center rounded-[var(--wui-radius-sm)] px-1.5",
              "text-[11px] font-medium tabular transition-colors duration-100",
              active
                ? "bg-primary-container text-on-primary-container"
                : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
            )}
          >
            {compact ? index + 1 : index + 1}
            {count > 0 ? (
              <span
                aria-hidden
                className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current opacity-70"
              />
            ) : null}
          </button>
        )
      })}
      {workspaceCount > state.workspaces.length ? null : (
        <button
          type="button"
          aria-label="Create workspace"
          onClick={() => {
            const id = store.createWorkspace()
            store.switchWorkspace(id)
          }}
          className="wui-focus grid size-6 place-items-center rounded-[var(--wui-radius-sm)] text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
        >
          <Icon name="add" size={14} />
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- ControlCenter

const themeOptions = [
  { value: "light", label: "Light", icon: "light_mode" },
  { value: "dark", label: "Dark", icon: "dark_mode" },
  { value: "system", label: "System", icon: "brightness_auto" },
] as const

const densityOptions = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "touch", label: "Touch" },
] as const

const effectOptions = [
  { value: "rich", label: "Rich", icon: "auto_awesome", description: "Layered glass, full motion" },
  { value: "balanced", label: "Balanced", icon: "balance", description: "Lighter blur, standard motion" },
  {
    value: "performance",
    label: "Performance",
    icon: "speed",
    description: "Opaque chrome, instant motion",
  },
] as const

export function ControlCenterContent() {
  const { appearance, setAppearance } = useDesktop()
  return (
    <div className="flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-4 p-1">
      <section className="flex flex-col gap-2">
        <h3 className="text-label font-medium text-on-surface-variant">Appearance</h3>
        <div className="grid grid-cols-3 gap-1 rounded-[var(--wui-radius-default)] bg-surface-container/60 p-1">
          {themeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setAppearance({ theme: option.value })}
              aria-pressed={appearance.theme === option.value}
              className={cn(
                "wui-focus flex h-8 items-center justify-center gap-1.5 rounded-[var(--wui-radius-sm)] text-label",
                appearance.theme === option.value
                  ? "bg-surface-lowest text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              <Icon name={option.icon} size={16} />
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-label font-medium text-on-surface-variant">Density</h3>
        <div className="grid grid-cols-3 gap-1 rounded-[var(--wui-radius-default)] bg-surface-container/60 p-1">
          {densityOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setAppearance({ density: option.value })}
              aria-pressed={appearance.density === option.value}
              className={cn(
                "wui-focus h-8 rounded-[var(--wui-radius-sm)] text-label",
                appearance.density === option.value
                  ? "bg-surface-lowest text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-label font-medium text-on-surface-variant">Visual effects</h3>
        <div className="flex flex-col gap-1">
          {effectOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setAppearance({ effects: option.value })}
              aria-pressed={appearance.effects === option.value}
              className={cn(
                "wui-focus flex items-center gap-2.5 rounded-[var(--wui-radius-sm)] border px-2 py-1.5 text-left",
                appearance.effects === option.value
                  ? "border-primary/40 bg-primary-container/30"
                  : "border-transparent hover:bg-surface-container/70",
              )}
            >
              <Icon name={option.icon} size={18} className="text-on-surface-variant" />
              <span className="min-w-0 flex-1">
                <span className="block text-body text-on-surface">{option.label}</span>
                <span className="block text-body-sm text-on-surface-variant">{option.description}</span>
              </span>
              {appearance.effects === option.value ? <Icon name="check" size={16} /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-label font-medium text-on-surface-variant">Wallpaper</h3>
        <div className="grid grid-cols-4 gap-1.5">
          {wallpaperVariants.map((variant) => (
            <button
              key={variant}
              type="button"
              aria-label={`${variant} wallpaper`}
              aria-pressed={appearance.wallpaper === variant}
              onClick={() => setAppearance({ wallpaper: variant })}
              className={cn(
                "wui-focus h-12 overflow-hidden rounded-[var(--wui-radius-sm)] border-2",
                appearance.wallpaper === variant ? "border-primary" : "border-transparent",
              )}
            >
              <span className={cn("block size-full", `wui-wallpaper-${variant}`)} />
            </button>
          ))}
        </div>
      </section>

      <Separator />
      <label className="flex items-center justify-between gap-3">
        <span className="text-body text-on-surface">
          High contrast
          <span className="block text-body-sm text-on-surface-variant">
            Stronger borders, opaque chrome
          </span>
        </span>
        <Switch
          checked={appearance.contrast === "high"}
          onCheckedChange={(checked) => setAppearance({ contrast: checked ? "high" : "normal" })}
          aria-label="High contrast"
        />
      </label>
    </div>
  )
}

export interface ControlCenterProps {
  trigger?: React.ReactNode
  align?: "start" | "center" | "end"
}

export function ControlCenter({ trigger, align = "end" }: ControlCenterProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        {trigger ?? <IconButton icon="tune" label="Open control center" size="icon-sm" />}
      </PopoverTrigger>
      <PopoverContent align={align} className="p-3">
        <ControlCenterContent />
      </PopoverContent>
    </Popover>
  )
}

// ------------------------------------------------------------ NotificationCenter

export function NotificationCenter({
  align = "center",
  trigger,
}: {
  align?: "start" | "center" | "end"
  trigger?: React.ReactNode
}) {
  const { store } = useDesktop()
  const state = useDesktopState()
  const unread = state.notifications.filter((notification) => !notification.read).length

  return (
    <Popover>
      <PopoverTrigger asChild>
        {trigger ?? <IconButton icon="notifications" label="Notifications" size="icon-sm" />}
      </PopoverTrigger>
      <PopoverContent align={align} className="w-[min(360px,calc(100vw-2rem))] p-0">
        <header className="flex h-11 items-center gap-2 border-b border-outline-variant/60 px-3">
          <h3 className="text-title font-medium text-on-surface">Notifications</h3>
          {unread > 0 ? <Badge variant="primary">{unread} new</Badge> : null}
          <button
            type="button"
            onClick={() => store.markNotificationsRead()}
            className="wui-focus ml-auto rounded-sm text-body-sm font-medium text-primary hover:underline"
          >
            Mark all read
          </button>
        </header>
        <div className="wui-scroll max-h-80 overflow-y-auto p-1.5">
          {state.notifications.length === 0 ? (
            <EmptyState
              icon="notifications_off"
              title="You're all caught up"
              description="System and application notifications appear here."
            />
          ) : (
            state.notifications.map((notification) => (
              <article
                key={notification.id}
                className="group flex gap-2.5 rounded-[var(--wui-radius-sm)] p-2 hover:bg-surface-container/70"
              >
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-surface-container text-on-surface-variant">
                  <Icon name={notification.icon ?? "notifications"} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-body font-medium text-on-surface">{notification.title}</p>
                    {!notification.read ? (
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="Unread" />
                    ) : null}
                  </div>
                  {notification.body ? (
                    <p className="line-clamp-2 text-body-sm text-on-surface-variant">{notification.body}</p>
                  ) : null}
                  <p className="mt-0.5 text-[11px] text-on-surface-variant">
                    {formatRelativeTime(notification.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Dismiss ${notification.title}`}
                  onClick={() => store.dismissNotification(notification.id)}
                  className="wui-focus grid size-6 shrink-0 place-items-center self-start rounded-sm text-on-surface-variant opacity-0 hover:bg-surface-container focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <Icon name="close" size={14} />
                </button>
              </article>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

// ------------------------------------------------------------------ SystemPanel

export interface SystemPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  appName?: string
  appIcon?: string
  showWorkspaces?: boolean
}

export function SystemPanel({
  appName,
  appIcon,
  showWorkspaces = true,
  className,
  ...props
}: SystemPanelProps) {
  const { store, openApp, apps } = useDesktop()
  const state = useDesktopState()
  const [now, setNow] = React.useState(() => new Date())
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const focusedWindow = state.windows.find((window) => window.id === state.focusedWindowId)
  const activeApp = focusedWindow
    ? apps.find((app) => app.id === focusedWindow.appId)
    : appName
      ? apps.find((app) => app.name === appName)
      : null

  return (
    <header
      data-slot="system-panel"
      className={cn("wui-panel wui-chrome", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="wui-focus flex h-6 max-w-40 items-center gap-1.5 rounded-[var(--wui-radius-sm)] px-1.5 text-label font-medium text-on-surface hover:bg-surface-container"
              aria-label={`Application menu: ${activeApp?.name ?? appName ?? "WUI"}`}
            >
              <Icon name={activeApp?.icon ?? appIcon ?? "grid_view"} size={16} filled />
              <span className="truncate">{activeApp?.name ?? appName ?? "WUI"}</span>
              <Icon name="expand_more" size={14} className="text-on-surface-variant" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 p-1.5">
            <p className="px-2 py-1 text-label text-on-surface-variant">Applications</p>
            {apps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => openApp(app.id)}
                className="wui-focus flex h-8 w-full items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 text-body text-on-surface hover:bg-surface-container"
              >
                <Icon name={app.icon} size={16} />
                {app.name}
              </button>
            ))}
            <Separator className="my-1" />
            <button
              type="button"
              onClick={() => store.setLauncherOpen(true)}
              className="wui-focus flex h-8 w-full items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 text-body text-on-surface hover:bg-surface-container"
            >
              <Icon name="search" size={16} />
              Search
              <span className="ml-auto font-mono text-[11px] text-on-surface-variant">Ctrl K</span>
            </button>
          </PopoverContent>
        </Popover>
        {showWorkspaces ? <WorkspaceSwitcher /> : null}
      </div>

      <div className="absolute left-1/2 flex -translate-x-1/2 items-center">
        <NotificationCenter
          trigger={
            <button
              type="button"
              aria-label={`Notifications and calendar, ${mounted ? formatClock(now) : ""} ${mounted ? formatDate(now) : ""}`}
              className="wui-focus flex h-6 items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 text-[12px] font-medium text-on-surface hover:bg-surface-container"
            >
              <span className="tabular">{mounted ? formatClock(now) : "--:--"}</span>
              <span className="hidden text-on-surface-variant @[700px]:inline">
                {mounted ? formatDate(now) : ""}
              </span>
              {state.notifications.some((notification) => !notification.read) ? (
                <span aria-label="Unread notifications" className="size-1.5 rounded-full bg-primary" />
              ) : null}
            </button>
          }
        />
      </div>

      <div className="ml-auto flex items-center gap-0.5">
        <IconButton
          icon="search"
          label="Open command launcher"
          size="icon-sm"
          onClick={() => store.setLauncherOpen(true)}
        />
        <IconButton
          icon="network_wifi"
          label="Network: connected"
          size="icon-sm"
          className="text-on-surface-variant"
          onClick={() => store.pushNotification({ appId: "system", title: "Network", body: "Connected to WUI-Lab · 5 GHz · Excellent signal" })}
        />
        <IconButton
          icon="volume_up"
          label="Volume: 64 percent"
          size="icon-sm"
          className="text-on-surface-variant"
          onClick={() => store.pushNotification({ appId: "system", title: "Audio", body: "Output: Built-in speakers" })}
        />
        <span className="flex h-6 items-center gap-1 px-1 text-[11px] text-on-surface-variant tabular">
          <Icon name="battery_full" size={16} />
          82%
        </span>
        <ControlCenter />
      </div>
    </header>
  )
}

// ------------------------------------------------------------------ SystemTray

export function SystemTray({ className }: { className?: string }) {
  const { store } = useDesktop()
  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label="System tray" role="group">
      <IconButton icon="network_wifi" label="Network" size="icon-sm" />
      <IconButton icon="volume_up" label="Volume" size="icon-sm" />
      <IconButton icon="battery_full" label="Battery" size="icon-sm" />
      <ControlCenter />
      <IconButton
        icon="notifications"
        label="Notifications"
        size="icon-sm"
        onClick={() => store.markNotificationsRead()}
      />
    </div>
  )
}

// ------------------------------------------------------------------ TaskSwitcher

interface TaskSwitcherWindow {
  id: string
  title: string
  appId: string
  workspaceId: string
  icon?: string
  focused?: boolean
}

export function TaskSwitcher() {
  const { store, apps } = useDesktop()
  const state = useDesktopState()
  const [open, setOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const returnFocusRef = React.useRef<HTMLElement | null>(null)
  const wasOpen = React.useRef(false)

  const windows = React.useMemo<TaskSwitcherWindow[]>(
    () =>
      state.windows
        .filter((window) => !window.parentWindowId)
        .sort((a, b) => b.zIndex - a.zIndex)
        .map((window) => ({
          id: window.id,
          title: window.title,
          appId: window.appId,
          workspaceId: window.workspaceId,
          icon: window.icon ?? apps.find((app) => app.id === window.appId)?.icon,
          focused: window.id === state.focusedWindowId,
        })),
    [state.windows, state.focusedWindowId, apps],
  )

  React.useEffect(() => {
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail
      const next = detail?.open ?? !open
      if (next) {
        returnFocusRef.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null
        const index = windows.findIndex((window) => window.focused)
        setActiveIndex(index >= 0 ? index : 0)
      }
      setOpen(next)
    }
    window.addEventListener("wui:task-switcher", listener)
    return () => window.removeEventListener("wui:task-switcher", listener)
  }, [open, windows])

  React.useEffect(() => {
    const previouslyOpen = wasOpen.current
    wasOpen.current = open
    if (open) {
      const timer = window.setTimeout(() => containerRef.current?.focus(), 0)
      return () => window.clearTimeout(timer)
    }
    if (previouslyOpen) {
      const target = returnFocusRef.current
      if (target?.isConnected) target.focus({ preventScroll: true })
      else document.querySelector<HTMLElement>('[data-slot="desktop"]')?.focus({ preventScroll: true })
    }
  }, [open])

  if (!open) return null

  const activate = (window: TaskSwitcherWindow) => {
    store.switchWorkspace(window.workspaceId)
    store.restoreWindow(window.id)
    setOpen(false)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      setOpen(false)
      return
    }
    if (["ArrowRight", "ArrowDown", "Tab"].includes(event.key)) {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % Math.max(windows.length, 1))
      return
    }
    if (["ArrowLeft", "ArrowUp"].includes(event.key)) {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + windows.length) % Math.max(windows.length, 1))
      return
    }
    if (event.key === "Enter") {
      event.preventDefault()
      const selected = windows[activeIndex]
      if (selected) activate(selected)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-scrim/40 p-6 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
      onKeyDown={onKeyDown}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Switch window"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="wui-glass wui-scroll flex max-h-[80vh] w-[min(760px,92vw)] flex-col gap-3 overflow-y-auto rounded-[var(--wui-radius-lg)] p-4 outline-none"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-title-lg text-on-surface">Switch window</h2>
          <span className="text-body-sm text-on-surface-variant tabular">{windows.length} windows</span>
        </div>
        {windows.length === 0 ? (
          <EmptyState
            icon="window"
            title="No windows open"
            description="Open an application from the dock or launcher."
          />
        ) : (
          <div className="grid grid-cols-1 gap-2 @[560px]:grid-cols-2">
            {windows.map((window, index) => {
              const active = index === activeIndex
              const workspace = state.workspaces.find((candidate) => candidate.id === window.workspaceId)
              return (
                <button
                  key={window.id}
                  type="button"
                  onClick={() => activate(window)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={cn(
                    "wui-focus flex items-center gap-3 rounded-[var(--wui-radius-md)] border p-2.5 text-left",
                    active
                      ? "border-primary/50 bg-primary-container/40"
                      : "border-outline-variant/50 bg-surface-container/40 hover:bg-surface-container",
                  )}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-[var(--wui-radius-sm)] bg-surface-container-high">
                    <Icon name={window.icon ?? "window"} size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-medium text-on-surface">
                      {window.title}
                    </span>
                    <span className="block text-body-sm text-on-surface-variant">
                      Workspace {workspace?.name ?? "?"}
                    </span>
                  </span>
                  {active ? <Icon name="keyboard_return" size={16} /> : null}
                </button>
              )
            })}
          </div>
        )}
        <p className="text-body-sm text-on-surface-variant">
          Use arrow keys to choose · <kbd className="font-mono">Enter</kbd> to switch ·{" "}
          <kbd className="font-mono">Esc</kbd> to close
        </p>
      </div>
    </div>
  )
}
