import * as React from "react"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  EmptyState,
  FileBrowser,
  Icon,
  InspectorPanel,
  InspectorSection,
  NavigationList,
  PropertyGrid,
  Sidebar,
  SidebarSection,
  SplitPane,
  StatusBar,
  formatBytes,
  type FileItem,
  type NavigationItem,
} from "@wirtualize/wui"
import type { DesktopAppProps } from "@wirtualize/wui-desktop"
import {
  demoRootId,
  findDemoFile,
  getDemoPath,
  isPreviewable,
  listDemoFolder,
  type DemoFile,
} from "./data"

const favoriteIds = ["documents", "projects", "images", "downloads", "music"] as const

interface HistoryState {
  stack: string[]
  index: number
}

function fileGlyph(
  file: DemoFile,
): "folder" | "description" | "code" | "image" | "movie" | "audio_file" {
  if (file.kind === "folder") return "folder"
  const mime = file.mime ?? ""
  if (mime.startsWith("image/")) return "image"
  if (mime.startsWith("audio/")) return "audio_file"
  if (mime.startsWith("video/")) return "movie"
  if (mime.includes("json") || mime.includes("typescript") || mime.includes("javascript"))
    return "code"
  return "description"
}

export function FilesApp({ windowId }: DesktopAppProps) {
  const [history, setHistory] = React.useState<HistoryState>({ stack: [demoRootId], index: 0 })
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [previewId, setPreviewId] = React.useState<string | null>(null)
  const [view, setView] = React.useState<"grid" | "list">("grid")

  const folderId = history.stack[history.index] ?? demoRootId
  const folder = findDemoFile(folderId) ?? findDemoFile(demoRootId)
  const files = listDemoFolder(folderId)
  const path = getDemoPath(folderId).map((entry) => ({ id: entry.id, label: entry.name }))
  const preview = previewId ? findDemoFile(previewId) : undefined

  const navigateTo = React.useCallback((nextId: string) => {
    const next = findDemoFile(nextId)
    if (!next || next.kind !== "folder") return
    setHistory((current) => {
      if (current.stack[current.index] === nextId) return current
      const stack = [...current.stack.slice(0, current.index + 1), nextId]
      return { stack, index: stack.length - 1 }
    })
    setSelectedIds([])
    setPreviewId(null)
  }, [])

  const goBack = () => {
    setHistory((current) =>
      current.index > 0 ? { ...current, index: current.index - 1 } : current,
    )
    setSelectedIds([])
    setPreviewId(null)
  }

  const goForward = () => {
    setHistory((current) =>
      current.index < current.stack.length - 1 ? { ...current, index: current.index + 1 } : current,
    )
    setSelectedIds([])
    setPreviewId(null)
  }

  const goUp = () => {
    const parentId = folder?.parentId
    if (parentId) navigateTo(parentId)
  }

  const openItem = (item: FileItem) => {
    const entry = findDemoFile(item.id)
    if (!entry) return
    if (entry.kind === "folder") {
      navigateTo(entry.id)
      return
    }
    setSelectedIds([entry.id])
    setPreviewId(entry.id)
  }

  const selectedFiles = selectedIds.flatMap((id) => {
    const entry = findDemoFile(id)
    return entry ? [entry] : []
  })
  const selectedSize = selectedFiles.reduce((total, entry) => total + (entry.size ?? 0), 0)

  const locationItems: NavigationItem[] = [
    {
      id: demoRootId,
      label: "Home",
      icon: "home",
      badge: (
        <span className="tabular text-body-sm text-on-surface-variant">
          {listDemoFolder(demoRootId).length}
        </span>
      ),
    },
    ...favoriteIds.map((id) => {
      const entry = findDemoFile(id)
      const count = listDemoFolder(id).length
      return {
        id,
        label: entry?.name ?? id,
        icon:
          id === "images"
            ? ("photo_library" as const)
            : id === "music"
              ? ("library_music" as const)
              : id === "downloads"
                ? ("download" as const)
                : id === "projects"
                  ? ("work" as const)
                  : ("folder" as const),
        badge: <span className="tabular text-body-sm text-on-surface-variant">{count}</span>,
      }
    }),
  ]

  const sidebarValue = [demoRootId, ...favoriteIds].includes(
    folderId as (typeof favoriteIds)[number],
  )
    ? folderId
    : undefined

  return (
    <AppLayout
      header={
        <AppHeader
          icon="folder"
          title="Files"
          subtitle="Demo workspace"
          actions={
            <Badge variant="neutral" dot>
              Fixture data
            </Badge>
          }
        />
      }
      sidebar={
        <Sidebar>
          <SidebarSection label="Locations">
            <NavigationList
              label="File locations"
              items={locationItems}
              value={sidebarValue}
              onValueChange={navigateTo}
            />
          </SidebarSection>
          <SidebarSection label="Workspace">
            <div className="mx-1 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-2.5">
              <p className="text-body-sm font-medium text-on-surface">Read-only demo</p>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                Files, sizes and dates are fixtures. Nothing is read from or written to this device.
              </p>
            </div>
          </SidebarSection>
        </Sidebar>
      }
      statusBar={
        <StatusBar
          leading={
            <span className="flex items-center gap-1.5">
              <Icon name="verified_user" size={14} />
              Demo data
            </span>
          }
          trailing={<span className="tabular">{view === "grid" ? "Grid view" : "List view"}</span>}
        >
          {selectedFiles.length > 0 ? (
            <span className="tabular">
              {selectedFiles.length === 1
                ? selectedFiles[0]?.name
                : `${selectedFiles.length} items`}{" "}
              · {formatBytes(selectedSize)}
            </span>
          ) : (
            <span>Read-only fixture workspace · no filesystem access</span>
          )}
        </StatusBar>
      }
    >
      <SplitPane
        defaultRatio={0.64}
        minRatio={0.4}
        maxRatio={0.8}
        label="Resize file list and preview"
        className="bg-surface-container-lowest"
        separatorClassName="bg-surface-container-low"
      >
        <FileBrowser
          files={files}
          path={path}
          onNavigate={(id) => navigateTo(id)}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          onOpen={openItem}
          view={view}
          onViewChange={setView}
          onBack={goBack}
          onForward={goForward}
          onUp={goUp}
          canGoBack={history.index > 0}
          canGoForward={history.index < history.stack.length - 1}
          searchable={false}
          aria-label={`Files in ${folder?.name ?? "Home"}`}
          data-window-id={windowId}
        />
        <FilePreview file={preview} onOpenFolder={navigateTo} />
      </SplitPane>
    </AppLayout>
  )
}

function FilePreview({
  file,
  onOpenFolder,
}: {
  file: DemoFile | undefined
  onOpenFolder: (id: string) => void
}) {
  if (!file) {
    return (
      <InspectorPanel className="border-l border-outline-variant/60 bg-surface-container-low">
        <InspectorSection title="Preview">
          <EmptyState
            icon="preview"
            title="Nothing selected"
            description="Double-click a text file to read it here without leaving the file manager."
            className="px-2 py-8"
          />
        </InspectorSection>
      </InspectorPanel>
    )
  }

  const location = getDemoPath(file.parentId ?? demoRootId)
    .map((entry) => entry.name)
    .join(" / ")

  return (
    <InspectorPanel className="border-l border-outline-variant/60 bg-surface-container-low">
      <div className="flex items-start gap-2.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--wui-radius-md)] bg-surface-container text-on-surface-variant">
          <Icon name={fileGlyph(file)} size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-title font-medium text-on-surface">{file.name}</h2>
          <p className="truncate text-body-sm text-on-surface-variant">
            {file.kind === "folder" ? "Folder" : (file.mime ?? "File")}
          </p>
        </div>
      </div>

      <InspectorSection title="Details">
        <PropertyGrid
          groups={[
            {
              id: "file-details",
              items: [
                { id: "kind", label: "Kind", value: file.kind === "folder" ? "Folder" : "File" },
                {
                  id: "size",
                  label: "Size",
                  value: file.kind === "folder" ? "—" : formatBytes(file.size ?? 0),
                },
                { id: "modified", label: "Modified", value: file.modified ?? "—" },
                { id: "location", label: "Location", value: location },
              ],
            },
          ]}
        />
      </InspectorSection>

      <InspectorSection title="Preview">
        {file.kind === "folder" ? (
          <div className="flex flex-col items-start gap-3 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-3">
            <p className="text-body text-on-surface-variant">
              {listDemoFolder(file.id).length} items in this folder.
            </p>
            <Button
              size="sm"
              variant="outline"
              icon="folder_open"
              onClick={() => onOpenFolder(file.id)}
            >
              Open folder
            </Button>
          </div>
        ) : file.content && isPreviewable(file) ? (
          <div className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest">
            <div className="flex h-7 items-center justify-between border-b border-outline-variant/60 px-2.5">
              <span className="text-label text-on-surface-variant">Read-only preview</span>
              <Badge size="sm" variant="neutral">
                {file.name.split(".").pop()?.toUpperCase() ?? "TEXT"}
              </Badge>
            </div>
            <pre className="wui-scroll max-h-72 overflow-auto p-2.5 font-mono text-mono-sm whitespace-pre-wrap break-words text-on-surface">
              {file.content}
            </pre>
          </div>
        ) : (
          <EmptyState
            icon="draft"
            title="No inline preview"
            description="This fixture represents a binary file. The demo does not decode documents, images or archives."
            className="px-2 py-6"
          />
        )}
      </InspectorSection>
    </InspectorPanel>
  )
}
