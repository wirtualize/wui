import * as React from "react"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"
import { NavigationList, type NavigationItem } from "./layout"

// -------------------------------------------------------------- SettingsLayout

export interface SettingsLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  navigation: NavigationItem[]
  activeId: string
  onNavigate: (id: string) => void
  navLabel?: string
  children: React.ReactNode
}

export const SettingsLayout = React.forwardRef<HTMLDivElement, SettingsLayoutProps>(
  ({ className, navigation, activeId, onNavigate, navLabel = "Settings sections", children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="settings-layout"
      className={cn("@container flex h-full min-h-0 bg-surface-container-lowest text-on-surface", className)}
      {...props}
    >
      <nav
        aria-label={navLabel}
        className="hidden w-56 shrink-0 border-r border-outline-variant/60 bg-surface-container-low p-2 @[640px]:block"
      >
        <NavigationList items={navigation} value={activeId} onValueChange={onNavigate} label={navLabel} />
      </nav>
      <div className="wui-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 @[900px]:p-6">{children}</div>
      </div>
    </div>
  ),
)
SettingsLayout.displayName = "SettingsLayout"

export interface SettingsPageProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  icon?: IconName
}

export const SettingsPage = React.forwardRef<HTMLDivElement, SettingsPageProps>(
  ({ className, title, description, icon, children, ...props }, ref) => (
    <section ref={ref} className={cn("flex flex-col gap-5", className)} {...props}>
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {icon ? <Icon name={icon} size={20} className="text-on-surface-variant" /> : null}
          <h1 className="text-headline-lg text-on-surface">{title}</h1>
        </div>
        {description ? <p className="max-w-prose text-body text-on-surface-variant">{description}</p> : null}
      </header>
      {children}
    </section>
  ),
)
SettingsPage.displayName = "SettingsPage"

export interface SettingsGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
}

export const SettingsGroup = React.forwardRef<HTMLDivElement, SettingsGroupProps>(
  ({ className, title, description, children, ...props }, ref) => (
    <section ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
      {title ? (
        <div className="px-1">
          <h2 className="text-title font-medium text-on-surface">{title}</h2>
          {description ? <p className="text-body-sm text-on-surface-variant">{description}</p> : null}
        </div>
      ) : null}
      <div className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest">
        {children}
      </div>
    </section>
  ),
)
SettingsGroup.displayName = "SettingsGroup"

export interface SettingsRowProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode
  description?: React.ReactNode
  icon?: IconName
  control?: React.ReactNode
  htmlFor?: string
  orientation?: "horizontal" | "vertical"
}

export const SettingsRow = React.forwardRef<HTMLDivElement, SettingsRowProps>(
  (
    { className, label, description, icon, control, htmlFor, orientation = "horizontal", children, ...props },
    ref,
  ) => (
    <div
      ref={ref}
      data-slot="settings-row"
      className={cn(
        "flex gap-4 border-b border-outline-variant/40 px-4 py-3 last:border-b-0",
        orientation === "horizontal" ? "items-center justify-between" : "flex-col",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {icon ? <Icon name={icon} size={18} className="mt-0.5 text-on-surface-variant" /> : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          {htmlFor ? (
            <label htmlFor={htmlFor} className="text-body text-on-surface">
              {label}
            </label>
          ) : (
            <div className="text-body text-on-surface">{label}</div>
          )}
          {description ? (
            <div className="text-body-sm text-on-surface-variant">{description}</div>
          ) : null}
        </div>
      </div>
      {control ? <div className="flex shrink-0 items-center gap-2">{control}</div> : null}
      {children}
    </div>
  ),
)
SettingsRow.displayName = "SettingsRow"

// -------------------------------------------------------------- PropertyGrid

export interface PropertyItem {
  id: string
  label: string
  value: React.ReactNode
  icon?: IconName
}

export interface PropertyGroup {
  id: string
  title?: string
  items: PropertyItem[]
}

export interface PropertyGridProps extends React.HTMLAttributes<HTMLDivElement> {
  groups: PropertyGroup[]
  label?: string
}

export const PropertyGrid = React.forwardRef<HTMLDivElement, PropertyGridProps>(
  ({ className, groups, label = "Properties", ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-4", className)} {...props}>
      {groups.map((group) => (
        <section key={group.id} aria-label={group.title ?? label} className="flex flex-col gap-1.5">
          {group.title ? (
            <h3 className="px-1 text-label font-medium text-on-surface-variant">{group.title}</h3>
          ) : null}
          <dl className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
            {group.items.map((item, index) => (
              <div
                key={item.id}
                className={cn(
                  "grid grid-cols-[minmax(90px,38%)_1fr] items-start gap-3 px-3 py-2",
                  index % 2 === 1 && "bg-surface-container/40",
                )}
              >
                <dt className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
                  {item.icon ? <Icon name={item.icon} size={14} /> : null}
                  {item.label}
                </dt>
                <dd className="min-w-0 break-words text-body text-on-surface">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  ),
)
PropertyGrid.displayName = "PropertyGrid"
