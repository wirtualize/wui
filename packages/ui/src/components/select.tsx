import * as React from "react"
import { Select as SelectPrimitive, Popover as PopoverPrimitive } from "radix-ui"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"
import { rankFuzzy } from "@wirtualize/wui-core"

export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

export const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    className={cn(
      "wui-focus flex h-[var(--wui-control-h)] w-full items-center justify-between gap-2 rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low px-3 text-body text-on-surface",
      "transition-[border-color] duration-[var(--wui-duration-state-change)] hover:border-on-surface-variant/70 data-[placeholder]:text-on-surface-variant",
      "disabled:cursor-not-allowed disabled:opacity-55 [&>span]:truncate",
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <Icon name="expand_more" size={16} className="text-on-surface-variant" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = "SelectTrigger"

export const SelectContent = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", sideOffset = 6, ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      position={position}
      sideOffset={sideOffset}
      className={cn(
        "wui-glass relative z-50 max-h-80 min-w-[8rem] overflow-hidden rounded-[var(--wui-radius-lg)] p-1.5 text-on-surface",
        "data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)]",
        "data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center">
        <Icon name="expand_less" size={16} />
      </SelectPrimitive.ScrollUpButton>
      <SelectPrimitive.Viewport className="wui-scroll max-h-72">{children}</SelectPrimitive.Viewport>
      <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center">
        <Icon name="expand_more" size={16} />
      </SelectPrimitive.ScrollDownButton>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
))
SelectContent.displayName = "SelectContent"

export const SelectLabel = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn("px-2 py-1.5 text-label text-on-surface-variant", className)}
    {...props}
  />
))
SelectLabel.displayName = "SelectLabel"

export const SelectItem = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex min-h-8 cursor-default select-none items-center rounded-[var(--wui-radius-sm)] py-1.5 pl-8 pr-2 text-body outline-none",
      "data-[highlighted]:bg-primary-container data-[highlighted]:text-on-primary-container data-[disabled]:pointer-events-none data-[disabled]:opacity-55",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 grid size-4 place-items-center">
      <SelectPrimitive.ItemIndicator>
        <Icon name="check" size={16} />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = "SelectItem"

export const SelectSeparator = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("my-1 h-px bg-outline-variant/60", className)}
    {...props}
  />
))
SelectSeparator.displayName = "SelectSeparator"

// --------------------------------------------------------------- Combobox

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  icon?: string
  disabled?: boolean
  keywords?: string[]
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  className?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

/**
 * Searchable single-select combobox. Radix Popover handles positioning and
 * dismissal; active descendant + arrow keys are managed locally.
 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select an option",
  searchPlaceholder = "Search…",
  emptyMessage = "No results found",
  disabled,
  className,
  id,
  ...aria
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const listId = React.useId()
  const selected = options.find((option) => option.value === value)
  const filtered = query
    ? rankFuzzy(
        query,
        options.map((option) => ({
          id: option.value,
          label: option.label,
          keywords: option.keywords,
          description: option.description,
        })),
      ).map((result) => options.find((option) => option.value === result.item.id)!)
    : options

  React.useEffect(() => {
    if (!open) {
      setQuery("")
      setActive(0)
    }
  }, [open])

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return
    onValueChange?.(option.value)
    setOpen(false)
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild disabled={disabled}>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-haspopup="listbox"
          className={cn(
            "wui-focus flex h-[var(--wui-control-h)] w-full items-center justify-between gap-2 rounded-[var(--wui-radius-default)] border border-outline bg-surface-container-low px-3 text-body",
            "transition-[border-color] duration-[var(--wui-duration-state-change)] hover:border-on-surface-variant/70",
            "disabled:cursor-not-allowed disabled:opacity-55",
            className,
          )}
          {...aria}
        >
          <span className={cn("flex min-w-0 items-center gap-2", !selected && "text-on-surface-variant")}>
            {selected?.icon ? <Icon name={selected.icon} size={16} /> : null}
            <span className="truncate">{selected?.label ?? placeholder}</span>
          </span>
          <Icon name="unfold_more" size={16} className="text-on-surface-variant" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="wui-glass z-50 w-[var(--radix-popover-trigger-width)] min-w-56 rounded-[var(--wui-radius-lg)] p-1.5 text-on-surface outline-none data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)]"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            const content = event.currentTarget as HTMLElement | null
            const input = content?.querySelector("input")
            input?.focus()
          }}
        >
          <div className="flex items-center gap-2 border-b border-outline-variant/60 px-2 pb-2">
            <Icon name="search" size={16} className="text-on-surface-variant" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault()
                  setActive((index) => Math.min(index + 1, filtered.length - 1))
                } else if (event.key === "ArrowUp") {
                  event.preventDefault()
                  setActive((index) => Math.max(index - 1, 0))
                } else if (event.key === "Enter") {
                  event.preventDefault()
                  const option = filtered[active]
                  if (option) choose(option)
                }
              }}
              placeholder={searchPlaceholder}
              className="h-8 w-full bg-transparent text-body outline-none placeholder:text-on-surface-variant"
              aria-label={searchPlaceholder}
              aria-autocomplete="list"
              aria-controls={listId}
              aria-activedescendant={
                filtered[active] ? `${listId}-${filtered[active]!.value}` : undefined
              }
              role="combobox"
              aria-expanded
            />
          </div>
          <div id={listId} role="listbox" className="wui-scroll mt-1 max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-2 py-6 text-center text-body text-on-surface-variant">{emptyMessage}</p>
            ) : (
              filtered.map((option, index) => (
                <div
                  key={option.value}
                  id={`${listId}-${option.value}`}
                  role="option"
                  aria-selected={option.value === value}
                  aria-disabled={option.disabled || undefined}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(option)}
                  className={cn(
                    "flex min-h-8 cursor-default items-center gap-2.5 rounded-[var(--wui-radius-sm)] px-2 py-1.5 text-body",
                    index === active && "bg-primary-container text-on-primary-container",
                    option.value === value && "font-medium",
                    option.disabled && "pointer-events-none opacity-55",
                  )}
                >
                  {option.icon ? <Icon name={option.icon} size={16} /> : null}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.description ? (
                      <span className="block truncate text-body-sm opacity-70">{option.description}</span>
                    ) : null}
                  </span>
                  {option.value === value ? <Icon name="check" size={16} /> : null}
                </div>
              ))
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
