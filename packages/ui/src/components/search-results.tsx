import * as React from "react"
import { fuzzyMatch } from "@wirtualize/wui-core"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"
import { Kbd } from "./badge"

export interface SearchResultItem {
  id: string
  title: string
  description?: string
  category?: string
  icon?: IconName
  shortcut?: string
  meta?: React.ReactNode
}

export interface SearchResultsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  query: string
  items: SearchResultItem[]
  activeId?: string
  onActiveChange?: (id: string) => void
  onSelect?: (id: string) => void
  label?: string
  emptyTitle?: string
  emptyDescription?: string
}

/** Grouped, fuzzy-highlighted search results with roving keyboard selection. */
export function SearchResults({
  query,
  items,
  activeId,
  onActiveChange,
  onSelect,
  label = "Search results",
  emptyTitle = "No results",
  emptyDescription = "Try a different search term.",
  className,
  ...props
}: SearchResultsProps) {
  const ranked = React.useMemo(() => {
    return items
      .map((item) => {
        const match = fuzzyMatch(query, `${item.title} ${item.description ?? ""}`)
        return match ? { item, match } : null
      })
      .filter((entry): entry is { item: SearchResultItem; match: { score: number; indices: number[] } } =>
        Boolean(entry),
      )
      .sort((a, b) => b.match.score - a.match.score)
  }, [items, query])

  const groups = React.useMemo(() => {
    const map = new Map<string, typeof ranked>()
    for (const entry of ranked) {
      const key = entry.item.category ?? "Results"
      const list = map.get(key) ?? []
      list.push(entry)
      map.set(key, list)
    }
    return [...map.entries()]
  }, [ranked])

  const listRef = React.useRef<HTMLDivElement>(null)

  const moveFocus = (event: React.KeyboardEvent, direction: 1 | -1) => {
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-result]") ?? [])]
    const index = buttons.findIndex((button) => button === document.activeElement)
    if (index === -1) return
    event.preventDefault()
    const next = buttons[(index + direction + buttons.length) % buttons.length]
    next?.focus()
  }

  return (
    <div
      ref={listRef}
      aria-label={label}
      className={cn("flex flex-col gap-2", className)}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") moveFocus(event, 1)
        if (event.key === "ArrowUp") moveFocus(event, -1)
      }}
      {...props}
    >
      {ranked.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
          <Icon name="search_off" size={24} className="text-on-surface-variant" />
          <p className="text-title text-on-surface">{emptyTitle}</p>
          <p className="text-body text-on-surface-variant">{emptyDescription}</p>
        </div>
      ) : (
        groups.map(([category, entries]) => (
          <section key={category} aria-label={category} className="flex flex-col gap-0.5">
            <h3 className="px-2 py-1 text-label font-medium text-on-surface-variant">{category}</h3>
            <ul className="flex flex-col gap-0.5">
              {entries.map(({ item, match }) => {
                const active = item.id === activeId
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-result
                      aria-current={active ? "true" : undefined}
                      onClick={() => {
                        onActiveChange?.(item.id)
                        onSelect?.(item.id)
                      }}
                      onFocus={() => onActiveChange?.(item.id)}
                      className={cn(
                        "wui-focus flex min-h-[var(--wui-row-h)] w-full cursor-default items-center gap-3 rounded-[var(--wui-radius-sm)] px-2.5 text-left",
                        active
                          ? "bg-primary-container text-on-primary-container"
                          : "text-on-surface hover:bg-surface-container/70",
                      )}
                    >
                      {item.icon ? <Icon name={item.icon} size={18} className="shrink-0" /> : null}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body">
                          <Highlighted text={item.title} indices={match.indices} />
                        </span>
                        {item.description ? (
                          <span className={cn("block truncate text-body-sm", active ? "text-on-primary-container/90" : "text-on-surface-variant")}>
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                      {item.meta}
                      {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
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

// ------------------------------------------------------------- TerminalView

export type TerminalLineKind = "command" | "output" | "error" | "success" | "muted"

export interface TerminalLine {
  id: string
  kind: TerminalLineKind
  text: string
}

export interface TerminalViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  lines: TerminalLine[]
  prompt?: string
  cwd?: string
  onSubmit?: (command: string) => void
  inputLabel?: string
  autoScroll?: boolean
}

/**
 * Presentational terminal surface. Hosts supply lines and command callbacks;
 * WUI does not execute anything or claim OS access.
 */
export function TerminalView({
  lines,
  prompt = "$",
  cwd = "~",
  onSubmit,
  inputLabel = "Terminal command",
  autoScroll = true,
  className,
  ...props
}: TerminalViewProps) {
  const [value, setValue] = React.useState("")
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (autoScroll) endRef.current?.scrollIntoView({ block: "end" })
  }, [lines, autoScroll])

  const kindClass: Record<TerminalLineKind, string> = {
    command: "text-on-surface",
    output: "text-on-surface-variant",
    error: "text-error",
    success: "text-success",
    muted: "text-on-surface-variant/60",
  }

  return (
    <div
      data-slot="terminal"
      className={cn(
        "wui-scroll flex h-full min-h-0 flex-col overflow-y-auto bg-surface-container-lowest p-3 font-mono text-mono-md",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-0.5" role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((line) => (
          <div key={line.id} className={cn("whitespace-pre-wrap break-words", kindClass[line.kind])}>
            {line.kind === "command" ? (
              <span className="select-none text-tertiary">{prompt} </span>
            ) : null}
            {line.text}
          </div>
        ))}
      </div>
      <div ref={endRef} />
      {onSubmit ? (
        <form
          className="mt-1 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (!value.trim()) return
            onSubmit(value)
            setValue("")
          }}
        >
          <label htmlFor="wui-terminal-input" className="sr-only">
            {inputLabel}
          </label>
          <span aria-hidden className="select-none text-tertiary">
            {prompt}
          </span>
          <span className="select-none text-body-sm text-on-surface-variant">{cwd}</span>
          <input
            id="wui-terminal-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label={inputLabel}
            autoComplete="off"
            spellCheck={false}
            className="h-6 flex-1 border-0 bg-transparent font-mono text-mono-md text-on-surface outline-none placeholder:text-on-surface-variant/60"
            placeholder="Type a command…"
          />
        </form>
      ) : null}
    </div>
  )
}
