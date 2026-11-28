import * as React from "react"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"
import { detectPlatform, formatBinding, type Platform } from "@wirtualize/wui-core"
import { Kbd } from "./badge"

// --------------------------------------------------------------- AppLayout

export interface AppLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Application header. Stays above the content grid. */
  header?: React.ReactNode
  /** Persistent navigation pane. Collapses below 520px container width by default. */
  sidebar?: React.ReactNode
  /** Contextual inspector. Appears at 900px+ container width by default. */
  inspector?: React.ReactNode
  /** Status bar pinned to the bottom. */
  statusBar?: React.ReactNode
  sidebarWidth?: number
  inspectorWidth?: number
  /** Force-hide the sidebar regardless of available width. */
  sidebarCollapsed?: boolean
  inspectorCollapsed?: boolean
}

/**
 * Container-first application shell. Uses CSS container queries, not viewport
 * assumptions, so the same app works inside a window, a pane, or a full page.
 */
export const AppLayout = React.forwardRef<HTMLDivElement, AppLayoutProps>(
  (
    {
      className,
      header,
      sidebar,
      inspector,
      statusBar,
      sidebarWidth = 220,
      inspectorWidth = 288,
      sidebarCollapsed,
      inspectorCollapsed,
      children,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      data-slot="app-layout"
      className={cn(
        "@container flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface-container-lowest text-on-surface",
        className,
      )}
      {...props}
    >
      {header}
      <div className="flex min-h-0 flex-1">
        {sidebar && !sidebarCollapsed ? (
          <aside
            aria-label="Application navigation"
            className="hidden w-[var(--wui-sidebar-width)] shrink-0 flex-col border-r border-outline-variant/60 bg-surface-container-low @[520px]:flex"
            style={{ "--wui-sidebar-width": `${sidebarWidth}px` } as React.CSSProperties}
          >
            {sidebar}
          </aside>
        ) : null}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</main>
        {inspector && !inspectorCollapsed ? (
          <aside
            aria-label="Inspector"
            className="hidden w-[var(--wui-inspector-width)] shrink-0 flex-col border-l border-outline-variant/60 bg-surface-container-low @[900px]:flex"
            style={{ "--wui-inspector-width": `${inspectorWidth}px` } as React.CSSProperties}
          >
            {inspector}
          </aside>
        ) : null}
      </div>
      {statusBar}
    </div>
  ),
)
AppLayout.displayName = "AppLayout"

// --------------------------------------------------------------- AppHeader

export interface AppHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  icon?: IconName
  /** Leading controls, e.g. a back button or sidebar toggle. */
  leading?: React.ReactNode
  actions?: React.ReactNode
  center?: React.ReactNode
  /** Render as a floating chrome bar (fullscreen windows) instead of Tier 1. */
  floating?: boolean
}

export const AppHeader = React.forwardRef<HTMLDivElement, AppHeaderProps>(
  (
    { className, title, subtitle, icon, leading, actions, center, floating, children, ...props },
    ref,
  ) => (
    <header
      ref={ref}
      data-slot="app-header"
      className={cn(
        "flex h-[var(--wui-header-h)] shrink-0 items-center gap-2 px-3",
        floating
          ? "wui-glass rounded-[var(--wui-radius-md)]"
          : "border-b border-outline-variant/60 bg-surface-container-lowest/95",
        className,
      )}
      {...props}
    >
      {leading ? <div className="flex shrink-0 items-center gap-1">{leading}</div> : null}
      {icon ? <Icon name={icon} size={18} className="text-on-surface-variant" /> : null}
      {title ? (
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-title font-medium text-on-surface">{title}</h1>
          {subtitle ? (
            <span className="hidden truncate text-body-sm text-on-surface-variant @[700px]:inline">
              {subtitle}
            </span>
          ) : null}
        </div>
      ) : null}
      {center ? <div className="mx-auto flex min-w-0 flex-1 justify-center">{center}</div> : null}
      {children}
      {actions ? <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div> : null}
    </header>
  ),
)
AppHeader.displayName = "AppHeader"

// ----------------------------------------------------------------- Toolbar

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical"
}

export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  ({ className, orientation = "horizontal", ...props }, ref) => (
    <div
      ref={ref}
      role="toolbar"
      aria-orientation={orientation}
      data-slot="toolbar"
      className={cn(
        "flex shrink-0 gap-1 border-outline-variant/60",
        orientation === "horizontal"
          ? "h-10 items-center border-b px-2"
          : "w-10 flex-col items-center border-r py-2",
        className,
      )}
      {...props}
    />
  ),
)
Toolbar.displayName = "Toolbar"

export const ToolbarSeparator = () => (
  <span aria-hidden className="mx-1 h-4 w-px bg-outline-variant/60" />
)

// ----------------------------------------------------------------- Sidebar

export const Sidebar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidebar"
      className={cn("wui-scroll flex h-full flex-col gap-1 overflow-y-auto p-2", className)}
      {...props}
    />
  ),
)
Sidebar.displayName = "Sidebar"

export interface SidebarSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  action?: React.ReactNode
}

export const SidebarSection = React.forwardRef<HTMLDivElement, SidebarSectionProps>(
  ({ className, label, action, children, ...props }, ref) => (
    <section ref={ref} className={cn("flex flex-col gap-0.5 py-1", className)} {...props}>
      {label ? (
        <div className="flex h-6 items-center justify-between px-2">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            {label}
          </h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  ),
)
SidebarSection.displayName = "SidebarSection"

export interface NavigationItem {
  id: string
  label: string
  icon?: IconName
  badge?: React.ReactNode
  description?: string
  disabled?: boolean
}

export interface NavigationListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: NavigationItem[]
  value?: string
  onValueChange?: (id: string) => void
  label?: string
}

/** Accessible single-selection navigation list with roving arrow navigation. */
export const NavigationList = React.forwardRef<HTMLDivElement, NavigationListProps>(
  ({ className, items, value, onValueChange, label, ...props }, ref) => {
    const listRef = React.useRef<HTMLDivElement>(null)

    const onKeyDown = (event: React.KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
      event.preventDefault()
      const enabled = items.filter((item) => !item.disabled)
      if (!enabled.length) return
      const current = enabled.findIndex((item) => item.id === value)
      let next = current
      if (event.key === "ArrowDown") next = (current + 1) % enabled.length
      if (event.key === "ArrowUp") next = (current - 1 + enabled.length) % enabled.length
      if (event.key === "Home") next = 0
      if (event.key === "End") next = enabled.length - 1
      const target = enabled[next]
      if (target) {
        onValueChange?.(target.id)
        const element = listRef.current?.querySelector<HTMLElement>(`[data-nav-id="${target.id}"]`)
        element?.focus()
      }
    }

    return (
      <div
        ref={(node) => {
          listRef.current = node
          if (typeof ref === "function") ref(node)
          else if (ref) ref.current = node
        }}
        role="list"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn("flex flex-col gap-0.5", className)}
        {...props}
      >
        {items.map((item) => {
          const active = item.id === value
          return (
            <div key={item.id} role="listitem">
            <button
              type="button"
              data-nav-id={item.id}
              aria-current={active ? "page" : undefined}
              aria-disabled={item.disabled || undefined}
              tabIndex={active || (!value && item === items[0]) ? 0 : -1}
              onClick={() => !item.disabled && onValueChange?.(item.id)}
              className={cn(
                "wui-focus flex min-h-[var(--wui-row-h)] w-full items-center gap-2.5 rounded-[var(--wui-radius-sm)] px-2 text-left text-body",
                "transition-colors duration-[var(--wui-duration-state-change)]",
                active
                  ? "bg-primary-container font-medium text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                item.disabled && "pointer-events-none opacity-55",
              )}
            >
              {item.icon ? (
                <Icon name={item.icon} size={20} filled={active} className="shrink-0" />
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.label}</span>
                {item.description ? (
                  <span className="block truncate text-body-sm opacity-70">{item.description}</span>
                ) : null}
              </span>
              {item.badge ? <span className="shrink-0">{item.badge}</span> : null}
            </button>
            </div>
          )
        })}
      </div>
    )
  },
)
NavigationList.displayName = "NavigationList"

// -------------------------------------------------------- Inspector panel

export const InspectorPanel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="inspector"
      className={cn("wui-scroll flex h-full flex-col gap-4 overflow-y-auto p-3", className)}
      {...props}
    />
  ),
)
InspectorPanel.displayName = "InspectorPanel"

export interface InspectorSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  action?: React.ReactNode
}

export const InspectorSection = React.forwardRef<HTMLDivElement, InspectorSectionProps>(
  ({ className, title, action, children, ...props }, ref) => (
    <section ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex h-6 items-center justify-between">
        <h2 className="text-label font-medium text-on-surface-variant">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  ),
)
InspectorSection.displayName = "InspectorSection"

// --------------------------------------------------------------- StatusBar

export interface StatusBarProps extends React.HTMLAttributes<HTMLDivElement> {
  leading?: React.ReactNode
  trailing?: React.ReactNode
}

export const StatusBar = React.forwardRef<HTMLDivElement, StatusBarProps>(
  ({ className, leading, trailing, children, ...props }, ref) => (
    <footer
      ref={ref}
      data-slot="status-bar"
      className={cn(
        "flex h-7 shrink-0 items-center gap-3 border-t border-outline-variant/60 bg-surface-container-low px-3 text-body-sm text-on-surface-variant",
        className,
      )}
      {...props}
    >
      {leading}
      <div className="flex min-w-0 flex-1 items-center gap-3 truncate">{children}</div>
      {trailing ? <div className="flex shrink-0 items-center gap-3">{trailing}</div> : null}
    </footer>
  ),
)
StatusBar.displayName = "StatusBar"

// -------------------------------------------------------------- Breadcrumbs

export interface BreadcrumbItem {
  id: string
  label: string
  icon?: IconName
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
  onNavigate?: (id: string, index: number) => void
}

export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(
  ({ className, items, onNavigate, ...props }, ref) => (
    <nav ref={ref} aria-label="Breadcrumb" className={cn("min-w-0", className)} {...props}>
      <ol className="flex min-w-0 items-center gap-0.5">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={item.id} className="flex min-w-0 items-center gap-0.5">
              {index > 0 ? (
                <Icon name="chevron_right" size={14} className="shrink-0 text-on-surface-variant/60" />
              ) : null}
              <button
                type="button"
                aria-current={last ? "page" : undefined}
                onClick={() => onNavigate?.(item.id, index)}
                className={cn(
                  "wui-focus flex h-7 min-w-0 items-center gap-1.5 rounded-sm px-1.5 text-body",
                  last
                    ? "font-medium text-on-surface"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                )}
              >
                {item.icon ? <Icon name={item.icon} size={14} /> : null}
                <span className="truncate">{item.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  ),
)
Breadcrumbs.displayName = "Breadcrumbs"

// --------------------------------------------------------------- EmptyState

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: IconName
  title: string
  description?: string
  action?: React.ReactNode
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon = "inbox", title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-6 py-12 text-center",
        className,
      )}
      {...props}
    >
      <span className="mb-1 grid size-12 place-items-center rounded-full bg-surface-container text-on-surface-variant">
        <Icon name={icon} size={24} />
      </span>
      <h3 className="text-title-lg text-on-surface">{title}</h3>
      {description ? (
        <p className="max-w-sm text-body text-on-surface-variant">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  ),
)
EmptyState.displayName = "EmptyState"

// --------------------------------------------------------- KeyboardShortcut

export interface KeyboardShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  binding: string
  platform?: Platform
}

export const KeyboardShortcut = React.forwardRef<HTMLSpanElement, KeyboardShortcutProps>(
  ({ className, binding, platform: forced, ...props }, ref) => {
    const [platform, setPlatform] = React.useState<Platform>(forced ?? "unknown")
    React.useEffect(() => {
      if (!forced && typeof navigator !== "undefined") setPlatform(detectPlatform(navigator))
    }, [forced])
    return (
      <span ref={ref} className={cn("inline-flex items-center", className)} {...props}>
        <Kbd>{formatBinding(binding, platform)}</Kbd>
      </span>
    )
  },
)
KeyboardShortcut.displayName = "KeyboardShortcut"

// --------------------------------------------------------- ApplicationIcon

const iconTones = {
  neutral: "bg-surface-container-high text-on-surface",
  primary: "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary: "bg-tertiary-container/30 text-tertiary",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container/30 text-error",
} as const

export interface ApplicationIconProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: IconName
  name?: string
  size?: 32 | 36 | 40 | 44 | 48 | 64
  tone?: keyof typeof iconTones
  image?: string
}

export const ApplicationIcon = React.forwardRef<HTMLDivElement, ApplicationIconProps>(
  ({ className, icon, name, size = 44, tone = "primary", image, style, ...props }, ref) => {
    const glyph = size >= 48 ? 28 : size >= 40 ? 22 : 20
    return (
      <div
        ref={ref}
        data-slot="application-icon"
        role={name ? "img" : undefined}
        aria-label={name}
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden rounded-[var(--wui-radius-md)]",
          "shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_6px_14px_-8px_rgba(0,0,0,0.5)]",
          iconTones[tone],
          className,
        )}
        style={{ width: size, height: size, ...style }}
        {...props}
      >
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <Icon name={icon} size={glyph as 20 | 24} />
        )}
      </div>
    )
  },
)
ApplicationIcon.displayName = "ApplicationIcon"
