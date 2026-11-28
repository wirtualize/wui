import * as React from "react"
import { cn } from "../lib/cn"
import { Icon, type IconName } from "../lib/icon"

// ------------------------------------------------------------------ ListView

export interface ListItem {
  id: string
  title: string
  subtitle?: string
  icon?: IconName
  meta?: React.ReactNode
  trailing?: React.ReactNode
  disabled?: boolean
}

export interface ListViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: ListItem[]
  selectedId?: string
  onSelect?: (id: string) => void
  onActivate?: (id: string) => void
  label?: string
  emptyMessage?: string
  multiSelect?: boolean
  selectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
}

export const ListView = React.forwardRef<HTMLDivElement, ListViewProps>(
  (
    {
      className,
      items,
      selectedId,
      onSelect,
      onActivate,
      label = "Items",
      emptyMessage = "No items",
      multiSelect,
      selectedIds = [],
      onSelectedIdsChange,
      ...props
    },
    ref,
  ) => {
    const listRef = React.useRef<HTMLDivElement>(null)

    const move = (event: React.KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
      event.preventDefault()
      const enabled = items.filter((item) => !item.disabled)
      if (!enabled.length) return
      const currentId = multiSelect ? selectedIds[selectedIds.length - 1] : selectedId
      const current = enabled.findIndex((item) => item.id === currentId)
      let next = current
      if (event.key === "ArrowDown") next = Math.min(current + 1, enabled.length - 1)
      if (event.key === "ArrowUp") next = Math.max(current - 1, 0)
      if (event.key === "Home") next = 0
      if (event.key === "End") next = enabled.length - 1
      const target = enabled[next]
      if (!target) return
      if (multiSelect) onSelectedIdsChange?.([target.id])
      else onSelect?.(target.id)
      listRef.current
        ?.querySelector<HTMLElement>(`[data-list-id="${CSS.escape(target.id)}"]`)
        ?.focus()
    }

    return (
      <div
        ref={(node) => {
          listRef.current = node
          if (typeof ref === "function") ref(node)
          else if (ref) ref.current = node
        }}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiSelect || undefined}
        onKeyDown={move}
        className={cn("flex flex-col gap-0.5", className)}
        {...props}
      >
        {items.length === 0 ? (
          <p className="px-3 py-8 text-center text-body text-on-surface-variant">{emptyMessage}</p>
        ) : (
          items.map((item) => {
            const selected = multiSelect ? selectedIds.includes(item.id) : selectedId === item.id
            return (
              <div
                key={item.id}
                role="option"
                aria-selected={selected}
                aria-disabled={item.disabled || undefined}
                tabIndex={selected || (!selectedId && item === items[0]) ? 0 : -1}
                data-list-id={item.id}
                onClick={() => {
                  if (item.disabled) return
                  if (multiSelect) {
                    onSelectedIdsChange?.(
                      selected
                        ? selectedIds.filter((id) => id !== item.id)
                        : [...selectedIds, item.id],
                    )
                  } else onSelect?.(item.id)
                }}
                onDoubleClick={() => !item.disabled && onActivate?.(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    if (!item.disabled) onActivate?.(item.id)
                  }
                  if (event.key === " " && multiSelect) {
                    event.preventDefault()
                    onSelectedIdsChange?.(
                      selected
                        ? selectedIds.filter((id) => id !== item.id)
                        : [...selectedIds, item.id],
                    )
                  }
                }}
                className={cn(
                  "wui-focus flex min-h-[var(--wui-row-h)] cursor-default select-none items-center gap-2.5 rounded-[var(--wui-radius-sm)] px-2.5",
                  "transition-colors duration-100",
                  selected
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface hover:bg-surface-container/70",
                  item.disabled && "pointer-events-none opacity-55",
                )}
              >
                {item.icon ? <Icon name={item.icon} size={18} className="shrink-0" /> : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body">{item.title}</span>
                  {item.subtitle ? (
                    <span className={cn("block truncate text-body-sm", selected ? "text-on-primary-container/90" : "text-on-surface-variant")}>
                      {item.subtitle}
                    </span>
                  ) : null}
                </span>
                {item.meta ? (
                  <span className={cn("shrink-0 text-body-sm tabular", selected ? "text-on-primary-container/90" : "text-on-surface-variant")}>
                    {item.meta}
                  </span>
                ) : null}
                {item.trailing}
              </div>
            )
          })
        )}
      </div>
    )
  },
)
ListView.displayName = "ListView"

// ------------------------------------------------------------------ TreeView

export interface TreeNode {
  id: string
  label: string
  icon?: IconName
  meta?: React.ReactNode
  children?: TreeNode[]
  disabled?: boolean
}

export interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  nodes: TreeNode[]
  selectedId?: string
  onSelect?: (id: string) => void
  defaultExpanded?: string[]
  label?: string
}

interface FlatNode {
  node: TreeNode
  level: number
  parentId?: string
  posinset: number
  setsize: number
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpanded = [],
  label = "Tree",
  className,
  ...props
}: TreeViewProps) {
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(defaultExpanded))
  const treeRef = React.useRef<HTMLDivElement>(null)

  const flatten = (list: TreeNode[], level = 0, parentId?: string): FlatNode[] => {
    const result: FlatNode[] = []
    list.forEach((node, index) => {
      result.push({ node, level, parentId, posinset: index + 1, setsize: list.length })
      if (node.children?.length && expanded.has(node.id)) {
        result.push(...flatten(node.children, level + 1, node.id))
      }
    })
    return result
  }
  const visible = flatten(nodes)

  const toggle = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const focusNode = (id: string) => {
    treeRef.current?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`)?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent, entry: FlatNode) => {
    const index = visible.findIndex((visibleNode) => visibleNode.node.id === entry.node.id)
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault()
        const next = visible[index + 1]
        if (next) {
          onSelect?.(next.node.id)
          focusNode(next.node.id)
        }
        break
      }
      case "ArrowUp": {
        event.preventDefault()
        const previous = visible[index - 1]
        if (previous) {
          onSelect?.(previous.node.id)
          focusNode(previous.node.id)
        }
        break
      }
      case "ArrowRight": {
        event.preventDefault()
        if (entry.node.children?.length && !expanded.has(entry.node.id)) toggle(entry.node.id)
        else {
          const firstChild = entry.node.children?.[0]
          if (firstChild) {
            onSelect?.(firstChild.id)
            focusNode(firstChild.id)
          }
        }
        break
      }
      case "ArrowLeft": {
        event.preventDefault()
        if (entry.node.children?.length && expanded.has(entry.node.id)) toggle(entry.node.id)
        else if (entry.parentId) {
          onSelect?.(entry.parentId)
          focusNode(entry.parentId)
        }
        break
      }
      case "Enter":
      case " ":
        event.preventDefault()
        if (entry.node.children?.length) toggle(entry.node.id)
        else onSelect?.(entry.node.id)
        break
      case "Home": {
        event.preventDefault()
        const first = visible[0]
        if (first) {
          onSelect?.(first.node.id)
          focusNode(first.node.id)
        }
        break
      }
      case "End": {
        event.preventDefault()
        const last = visible[visible.length - 1]
        if (last) {
          onSelect?.(last.node.id)
          focusNode(last.node.id)
        }
        break
      }
    }
  }

  return (
    <div
      ref={treeRef}
      role="tree"
      aria-label={label}
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    >
      {visible.map((entry) => {
        const { node, level } = entry
        const isExpanded = expanded.has(node.id)
        const selected = selectedId === node.id
        return (
          <div
            key={node.id}
            role="treeitem"
            aria-level={level + 1}
            aria-expanded={node.children?.length ? isExpanded : undefined}
            aria-selected={selected}
            aria-posinset={entry.posinset}
            aria-setsize={entry.setsize}
            aria-disabled={node.disabled || undefined}
            tabIndex={selected || (!selectedId && node === visible[0]?.node) ? 0 : -1}
            data-tree-id={node.id}
            onClick={() => {
              if (node.disabled) return
              onSelect?.(node.id)
              if (node.children?.length) toggle(node.id)
            }}
            onKeyDown={(event) => !node.disabled && onKeyDown(event, entry)}
            className={cn(
              "wui-focus flex min-h-[calc(var(--wui-row-h)-4px)] cursor-default select-none items-center gap-1.5 rounded-[var(--wui-radius-sm)] pr-2 text-body",
              selected
                ? "bg-primary-container text-on-primary-container"
                : "text-on-surface hover:bg-surface-container/70",
              node.disabled && "pointer-events-none opacity-55",
            )}
            style={{ paddingLeft: `${level * 14 + 4}px` }}
          >
            {node.children?.length ? (
              <Icon
                name="chevron_right"
                size={14}
                className={cn(
                  "shrink-0 text-on-surface-variant transition-transform duration-100",
                  isExpanded && "rotate-90",
                )}
              />
            ) : (
              <span className="w-3.5 shrink-0" />
            )}
            {node.icon ? <Icon name={node.icon} size={16} className="shrink-0" /> : null}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.meta ? (
              <span className="shrink-0 text-body-sm text-on-surface-variant tabular">{node.meta}</span>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
TreeView.displayName = "TreeView"

// ------------------------------------------------------------------ FileGrid

export type FileKind = "folder" | "file"

export interface FileItem {
  id: string
  name: string
  kind: FileKind
  icon?: IconName
  mime?: string
  size?: number
  modified?: string
  thumbnail?: string
}

const extensionIcons: Record<string, IconName> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  svg: "image",
  mp4: "movie",
  mov: "movie",
  webm: "movie",
  mp3: "audio_file",
  wav: "audio_file",
  flac: "audio_file",
  pdf: "picture_as_pdf",
  md: "description",
  txt: "description",
  json: "data_object",
  ts: "code",
  tsx: "code",
  js: "code",
  jsx: "code",
  py: "code",
  rs: "code",
  go: "code",
  zip: "folder_zip",
  tar: "folder_zip",
  gz: "folder_zip",
  xlsx: "table",
  csv: "table",
  doc: "description",
  docx: "description",
}

export const fileIcon = (item: FileItem): IconName => {
  if (item.icon) return item.icon
  if (item.kind === "folder") return "folder"
  const extension = item.name.split(".").pop()?.toLowerCase() ?? ""
  return extensionIcons[extension] ?? "draft"
}

export interface FileGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  files: FileItem[]
  selectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  onOpen?: (file: FileItem) => void
  label?: string
}

export function FileGrid({
  files,
  selectedIds = [],
  onSelectedIdsChange,
  onOpen,
  label = "Files",
  className,
  ...props
}: FileGridProps) {
  return (
    <div
      role="listbox"
      aria-label={label}
      aria-multiselectable
      className={cn(
        "grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-1.5 p-3",
        className,
      )}
      {...props}
    >
      {files.map((file) => {
        const selected = selectedIds.includes(file.id)
        return (
          <button
            key={file.id}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => {
              const next = selected
                ? selectedIds.filter((id) => id !== file.id)
                : [...selectedIds, file.id]
              onSelectedIdsChange?.(next)
            }}
            onDoubleClick={() => onOpen?.(file)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onOpen?.(file)
            }}
            className={cn(
              "wui-focus group flex min-h-28 flex-col items-center gap-2 rounded-[var(--wui-radius-md)] px-2 py-3 text-center",
              "transition-[background-color,box-shadow] duration-100",
              selected
                ? "bg-primary-container/60 ring-1 ring-primary"
                : "hover:bg-surface-container/70",
            )}
          >
            <span className="relative grid size-14 place-items-center">
              {file.thumbnail ? (
                <img
                  src={file.thumbnail}
                  alt=""
                  className="size-14 rounded-[var(--wui-radius-sm)] object-cover"
                />
              ) : (
                <Icon
                  name={fileIcon(file)}
                  size={36}
                  className={file.kind === "folder" ? "text-tertiary" : "text-on-surface-variant"}
                />
              )}
            </span>
            <span className="line-clamp-2 w-full break-words text-body-sm text-on-surface">
              {file.name}
            </span>
            {file.modified ? (
              <span className="text-[11px] text-on-surface-variant">{file.modified}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
FileGrid.displayName = "FileGrid"
