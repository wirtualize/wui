import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive, ContextMenu as ContextMenuPrimitive } from "radix-ui"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"

const menuContentClass =
  "wui-glass z-50 min-w-56 overflow-hidden rounded-[var(--wui-radius-lg)] p-1.5 text-on-surface outline-none data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]"

const itemClass =
  "relative flex min-h-8 cursor-default select-none items-center gap-2.5 rounded-[var(--wui-radius-sm)] px-2 py-1.5 text-body text-on-surface outline-none data-[highlighted]:bg-primary-container data-[highlighted]:text-on-primary-container data-[disabled]:pointer-events-none data-[disabled]:opacity-55"

const labelClass = "px-2 py-1.5 text-label font-medium text-on-surface-variant"

const separatorClass = "my-1 h-px bg-outline-variant/60"

const shortcutClass = "ml-auto pl-4 font-mono text-[11px] text-on-surface-variant tabular"

const subTriggerClass = cn(itemClass, "data-[state=open]:bg-surface-container")

// ------------------------------------------------------------------ shared

export interface MenuItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> {
  icon?: IconName
  shortcut?: string
  danger?: boolean
}

export const MenuItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Item>,
  MenuItemProps
>(({ className, icon, shortcut, danger, children, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      itemClass,
      danger && "text-error data-[highlighted]:bg-error-container/30 data-[highlighted]:text-error",
      className,
    )}
    {...props}
  >
    {icon ? <Icon name={icon} size={16} className="text-current opacity-80" /> : null}
    <span className="truncate">{children}</span>
    {shortcut ? <span className={shortcutClass}>{shortcut}</span> : null}
  </DropdownMenuPrimitive.Item>
))
MenuItem.displayName = "MenuItem"

export const Menu = DropdownMenuPrimitive.Root
export const MenuTrigger = DropdownMenuPrimitive.Trigger
export const MenuGroup = DropdownMenuPrimitive.Group
export const MenuPortal = DropdownMenuPrimitive.Portal

export const MenuContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, align = "start", sideOffset = 6, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      data-slot="menu-content"
      className={cn(menuContentClass, className)}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
))
MenuContent.displayName = "MenuContent"

export const MenuLabel = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Label ref={ref} className={cn(labelClass, className)} {...props} />
))
MenuLabel.displayName = "MenuLabel"

export const MenuSeparator = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator ref={ref} className={cn(separatorClass, className)} {...props} />
))
MenuSeparator.displayName = "MenuSeparator"

export const MenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem> & { icon?: IconName }
>(({ className, children, icon, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem ref={ref} className={cn(itemClass, "pl-8", className)} {...props}>
    <span className="absolute left-2 grid size-4 place-items-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Icon name={icon ?? "check"} size={16} />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
))
MenuCheckboxItem.displayName = "MenuCheckboxItem"

export const MenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem ref={ref} className={cn(itemClass, "pl-8", className)} {...props}>
    <span className="absolute left-2 grid size-4 place-items-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <span className="size-2 rounded-full bg-current" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
))
MenuRadioItem.displayName = "MenuRadioItem"

export const MenuSub = DropdownMenuPrimitive.Sub

export const MenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & { icon?: IconName }
>(({ className, icon, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger ref={ref} className={cn(subTriggerClass, className)} {...props}>
    {icon ? <Icon name={icon} size={16} className="opacity-80" /> : null}
    {children}
    <Icon name="chevron_right" size={16} className="ml-auto" />
  </DropdownMenuPrimitive.SubTrigger>
))
MenuSubTrigger.displayName = "MenuSubTrigger"

export const MenuSubContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.SubContent
      ref={ref}
      className={cn(menuContentClass, className)}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
))
MenuSubContent.displayName = "MenuSubContent"

// ------------------------------------------------------------- Context menu

export const ContextMenu = ContextMenuPrimitive.Root
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger
export const ContextMenuGroup = ContextMenuPrimitive.Group

export const ContextMenuContent = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Portal>
    <ContextMenuPrimitive.Content
      ref={ref}
      className={cn(menuContentClass, className)}
      {...props}
    />
  </ContextMenuPrimitive.Portal>
))
ContextMenuContent.displayName = "ContextMenuContent"

export const ContextMenuItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item> & {
    icon?: IconName
    shortcut?: string
    danger?: boolean
  }
>(({ className, icon, shortcut, danger, children, ...props }, ref) => (
  <ContextMenuPrimitive.Item
    ref={ref}
    className={cn(
      itemClass,
      danger && "text-error data-[highlighted]:bg-error-container/30 data-[highlighted]:text-error",
      className,
    )}
    {...props}
  >
    {icon ? <Icon name={icon} size={16} className="opacity-80" /> : null}
    <span className="truncate">{children}</span>
    {shortcut ? <span className={shortcutClass}>{shortcut}</span> : null}
  </ContextMenuPrimitive.Item>
))
ContextMenuItem.displayName = "ContextMenuItem"

export const ContextMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem>
>(({ className, children, ...props }, ref) => (
  <ContextMenuPrimitive.CheckboxItem ref={ref} className={cn(itemClass, "pl-8", className)} {...props}>
    <span className="absolute left-2 grid size-4 place-items-center">
      <ContextMenuPrimitive.ItemIndicator>
        <Icon name="check" size={16} />
      </ContextMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </ContextMenuPrimitive.CheckboxItem>
))
ContextMenuCheckboxItem.displayName = "ContextMenuCheckboxItem"

export const ContextMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Separator ref={ref} className={cn(separatorClass, className)} {...props} />
))
ContextMenuSeparator.displayName = "ContextMenuSeparator"

export const ContextMenuLabel = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Label ref={ref} className={cn(labelClass, className)} {...props} />
))
ContextMenuLabel.displayName = "ContextMenuLabel"

export const ContextMenuSub = ContextMenuPrimitive.Sub
export const ContextMenuSubTrigger = MenuSubTrigger
export const ContextMenuSubContent = MenuSubContent

// shadcn-compatible aliases
export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger
export const DropdownMenuGroup = DropdownMenuPrimitive.Group
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal
export const DropdownMenuContent = MenuContent
export const DropdownMenuItem = MenuItem
export const DropdownMenuCheckboxItem = MenuCheckboxItem
export const DropdownMenuRadioItem = MenuRadioItem
export const DropdownMenuLabel = MenuLabel
export const DropdownMenuSeparator = MenuSeparator
export const DropdownMenuSub = DropdownMenuPrimitive.Sub
export const DropdownMenuSubTrigger = MenuSubTrigger
export const DropdownMenuSubContent = MenuSubContent
