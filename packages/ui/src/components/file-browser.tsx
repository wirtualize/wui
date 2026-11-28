import * as React from "react"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"
import { formatBytes } from "../lib/format"
import { SearchInput } from "./input"
import { IconButton } from "./button"
import { Breadcrumbs } from "./layout"
import { EmptyState } from "./layout"
import { FileGrid, type FileItem } from "./list-view"
import { DataTable } from "./data-table"
import { Badge } from "./badge"

export interface FileBrowserProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  files: FileItem[]
  path: { id: string; label: string }[]
  onNavigate?: (id: string, index: number) => void
  selectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  onOpen?: (file: FileItem) => void
  view?: "grid" | "list"
  onViewChange?: (view: "grid" | "list") => void
  title?: string
  toolbarActions?: React.ReactNode
  emptyTitle?: string
  emptyDescription?: string
  /** Enable incremental filename filtering. */
  searchable?: boolean
  onBack?: () => void
  onForward?: () => void
  onUp?: () => void
  canGoBack?: boolean
  canGoForward?: boolean
}

/**
 * Generic file browser surface. It renders supplied fixture or host data and
 * never touches the operating system — Webtop or any host supplies callbacks.
 */
export function FileBrowser({
  files,
  path,
  onNavigate,
  selectedIds = [],
  onSelectedIdsChange,
  onOpen,
  view: controlledView,
  onViewChange,
  title,
  toolbarActions,
  emptyTitle = "This folder is empty",
  emptyDescription = "Files added here will appear in this view.",
  searchable = true,
  onBack,
  onForward,
  onUp,
  canGoBack,
  canGoForward,
  className,
  ...props
}: FileBrowserProps) {
  const [internalView, setInternalView] = React.useState<"grid" | "list">("grid")
  const view = controlledView ?? internalView
  const [query, setQuery] = React.useState("")

  const setView = (next: "grid" | "list") => {
    if (controlledView === undefined) setInternalView(next)
    onViewChange?.(next)
  }

  const filtered = query
    ? files.filter((file) => file.name.toLowerCase().includes(query.toLowerCase()))
    : files

  const selectedFiles = files.filter((file) => selectedIds.includes(file.id))
  const selectedSize = selectedFiles.reduce((total, file) => total + (file.size ?? 0), 0)

  return (
    <div
      data-slot="file-browser"
      className={cn("@container flex h-full min-h-0 flex-col bg-surface-container-lowest", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/60 px-2 py-1.5">
        <div className="flex items-center gap-0.5">
          <IconButton
            icon="arrow_back"
            label="Go back"
            size="icon-sm"
            disabled={!canGoBack}
            onClick={onBack}
          />
          <IconButton
            icon="arrow_forward"
            label="Go forward"
            size="icon-sm"
            disabled={!canGoForward}
            onClick={onForward}
          />
          <IconButton icon="arrow_upward" label="Go to parent folder" size="icon-sm" onClick={onUp} />
        </div>
        {title ? <span className="px-1 text-title font-medium text-on-surface">{title}</span> : null}
        <Breadcrumbs items={path} onNavigate={onNavigate} className="min-w-0 flex-1" />
        {searchable ? (
          <SearchInput
            aria-label="Filter files"
            placeholder="Filter files…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery("")}
            containerClassName="h-7 w-44"
            className="text-[12px]"
          />
        ) : null}
        <div className="flex items-center gap-1">
          <div className="flex items-center rounded-[var(--wui-radius-sm)] bg-surface-container p-0.5">
            <IconButton
              icon="grid_view"
              label="Grid view"
              size="icon-sm"
              variant={view === "grid" ? "subtle" : "ghost"}
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
            />
            <IconButton
              icon="view_list"
              label="List view"
              size="icon-sm"
              variant={view === "list" ? "subtle" : "ghost"}
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
            />
          </div>
          {toolbarActions}
        </div>
      </div>

      <div className="wui-scroll min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <EmptyState
            icon={query ? "search_off" : "folder_open"}
            title={query ? "No matching files" : emptyTitle}
            description={query ? `No files match “${query}”.` : emptyDescription}
          />
        ) : view === "grid" ? (
          <FileGrid
            files={filtered}
            selectedIds={selectedIds}
            onSelectedIdsChange={onSelectedIdsChange}
            onOpen={onOpen}
          />
        ) : (
          <DataTable
            ariaLabel="Files"
            rows={filtered}
            getRowId={(file) => file.id}
            selectedIds={selectedIds}
            onSelectedIdsChange={onSelectedIdsChange}
            onRowOpen={onOpen}
            dense
            rowClassName={() => "select-none"}
            columns={[
              {
                id: "name",
                header: "Name",
                sortValue: (file) => file.name,
                cell: (file) => (
                  <span className="flex items-center gap-2">
                    <Icon
                      name={file.kind === "folder" ? "folder" : "draft"}
                      size={16}
                      className={file.kind === "folder" ? "text-tertiary" : "text-on-surface-variant"}
                    />
                    <span className="truncate">{file.name}</span>
                    {file.kind === "folder" ? null : (
                      <Badge size="sm" variant="neutral">
                        {file.name.split(".").pop()?.toUpperCase() ?? "FILE"}
                      </Badge>
                    )}
                  </span>
                ),
              },
              {
                id: "kind",
                header: "Kind",
                sortValue: (file) => file.mime ?? file.kind,
                cell: (file) => (
                  <span className="text-on-surface-variant">
                    {file.kind === "folder" ? "Folder" : file.mime ?? "File"}
                  </span>
                ),
              },
              {
                id: "size",
                header: "Size",
                align: "end",
                sortValue: (file) => file.size ?? 0,
                cell: (file) => (
                  <span className="tabular text-on-surface-variant">
                    {file.kind === "folder" ? "—" : formatBytes(file.size ?? 0)}
                  </span>
                ),
              },
              {
                id: "modified",
                header: "Modified",
                align: "end",
                sortValue: (file) => file.modified ?? "",
                cell: (file) => <span className="text-on-surface-variant">{file.modified ?? "—"}</span>,
              },
            ]}
          />
        )}
      </div>

      <div className="flex h-7 shrink-0 items-center gap-3 border-t border-outline-variant/60 bg-surface-container-low px-3 text-body-sm text-on-surface-variant">
        <span className="tabular">
          {selectedIds.length > 0
            ? `${selectedIds.length} selected · ${formatBytes(selectedSize)}`
            : `${filtered.length} items`}
        </span>
        <span className="ml-auto hidden @[520px]:inline">Double-click to open</span>
      </div>
    </div>
  )
}
FileBrowser.displayName = "FileBrowser"
