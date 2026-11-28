import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { rankFuzzy } from "@wirtualize/wui-core"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"
import { Kbd } from "./badge"

export interface CommandItem {
  id: string
  label: string
  description?: string
  category?: string
  icon?: IconName
  keywords?: string[]
  shortcut?: string
  disabled?: boolean
  onSelect: () => void
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CommandItem[]
  placeholder?: string
  emptyMessage?: string
  /** Rendered in the footer; defaults to navigation hints. */
  footer?: React.ReactNode
  label?: string
}

/**
 * Raycast-inspired command launcher. Tier 3 glass, 640px, fuzzy matched,
 * fully keyboard driven and announced as a combobox/listbox pair.
 */
export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = "Search applications, files and actions…",
  emptyMessage = "No matching commands",
  footer,
  label = "Command launcher",
}: CommandPaletteProps) {
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const listId = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)

  const results = React.useMemo(() => {
    const ranked = rankFuzzy(
      query,
      items.map((item) => ({
        id: item.id,
        label: item.label,
        keywords: [...(item.keywords ?? []), item.category ?? "", item.description ?? ""],
        category: item.category,
        description: item.description,
      })),
    )
    return ranked.map((result) => ({
      item: items.find((item) => item.id === result.item.id)!,
      indices: result.indices,
    }))
  }, [items, query])

  React.useEffect(() => {
    if (open) {
      setQuery("")
      setActive(0)
    }
  }, [open])

  React.useEffect(() => {
    setActive((current) => Math.min(current, Math.max(results.length - 1, 0)))
  }, [results.length])

  const groups = React.useMemo(() => {
    const map = new Map<string, typeof results>()
    for (const result of results) {
      const category = result.item.category ?? "Actions"
      const list = map.get(category) ?? []
      list.push(result)
      map.set(category, list)
    }
    return [...map.entries()]
  }, [results])

  const run = (item: CommandItem) => {
    if (item.disabled) return
    item.onSelect()
    onOpenChange(false)
  }

  const flat = results.map((result) => result.item)

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive((current) => (current + 1) % Math.max(flat.length, 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((current) => (current - 1 + flat.length) % Math.max(flat.length, 1))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const item = flat[active]
      if (item) run(item)
    } else if (event.key === "Home") {
      event.preventDefault()
      setActive(0)
    } else if (event.key === "End") {
      event.preventDefault()
      setActive(Math.max(flat.length - 1, 0))
    }
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim/40 data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)] data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]" />
        <DialogPrimitive.Content
          aria-label={label}
          className={cn(
            "wui-glass fixed left-1/2 top-[16vh] z-50 flex w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-[var(--wui-radius-lg)] text-on-surface outline-none",
            "data-[state=open]:animate-[wui-surface-in_var(--wui-duration-surface-enter)_var(--wui-ease-surface-enter)]",
            "data-[state=closed]:animate-[wui-surface-out_var(--wui-duration-surface-exit)_var(--wui-ease-surface-exit)]",
          )}
          onKeyDown={onKeyDown}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            inputRef.current?.focus()
          }}
        >
          <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
          <div className="flex h-13 items-center gap-3 border-b border-outline-variant/60 px-4">
            <Icon name="search" size={20} className="text-on-surface-variant" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={flat[active] ? `${listId}-${flat[active]!.id}` : undefined}
              aria-autocomplete="list"
              placeholder={placeholder}
              className="h-full w-full bg-transparent text-body-lg text-on-surface outline-none placeholder:text-on-surface-variant"
            />
            <Kbd>Esc</Kbd>
          </div>
          <div
            id={listId}
            role="listbox"
            aria-label="Results"
            className="wui-scroll max-h-[min(52vh,420px)] overflow-y-auto p-1.5"
          >
            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                <Icon name="search_off" size={24} className="text-on-surface-variant" />
                <p className="text-body text-on-surface-variant">{emptyMessage}</p>
                <p className="text-body-sm text-on-surface-variant/70">
                  Try an application name, a file, or an action.
                </p>
              </div>
            ) : (
              groups.map(([category, group]) => (
                <div key={category} className="mb-1">
                  <p className="px-2.5 pb-1 pt-2 text-label font-medium text-on-surface-variant">
                    {category}
                  </p>
                  {group.map(({ item, indices }) => {
                    const flatIndex = flat.indexOf(item)
                    return (
                      <div
                        key={item.id}
                        id={`${listId}-${item.id}`}
                        role="option"
                        aria-selected={flatIndex === active}
                        aria-disabled={item.disabled || undefined}
                        onMouseMove={() => setActive(flatIndex)}
                        onClick={() => run(item)}
                        className={cn(
                          "flex min-h-[42px] cursor-default items-center gap-3 rounded-[var(--wui-radius-sm)] px-2.5 py-1.5",
                          flatIndex === active && "bg-primary-container text-on-primary-container",
                          item.disabled && "pointer-events-none opacity-55",
                        )}
                      >
                        {item.icon ? (
                          <span
                            className={cn(
                              "grid size-7 shrink-0 place-items-center rounded-[var(--wui-radius-sm)]",
                              flatIndex === active
                                ? "bg-on-primary-container/10"
                                : "bg-surface-container",
                            )}
                          >
                            <Icon name={item.icon} size={16} />
                          </span>
                        ) : null}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-body">
                            <Highlighted text={item.label} indices={indices} />
                          </span>
                          {item.description ? (
                            <span className="block truncate text-body-sm opacity-70">
                              {item.description}
                            </span>
                          ) : null}
                        </span>
                        {item.shortcut ? (
                          <span className="font-mono text-[11px] opacity-70 tabular">{item.shortcut}</span>
                        ) : null}
                        {flatIndex === active ? <Icon name="keyboard_return" size={16} /> : null}
                      </div>
                    )
                  })}
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-outline-variant/60 px-4 py-2 text-body-sm text-on-surface-variant">
            {footer ?? (
              <>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd>
                    navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <Kbd>↵</Kbd>
                    open
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon name="bolt" size={14} />
                  WUI command launcher
                </span>
              </>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function Highlighted({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>
  const set = new Set(indices)
  return (
    <>
      {[...text].map((character, index) =>
        set.has(index) ? (
          <mark key={index} className="bg-transparent font-semibold text-current">
            {character}
          </mark>
        ) : (
          <React.Fragment key={index}>{character}</React.Fragment>
        ),
      )}
    </>
  )
}
