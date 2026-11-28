import * as React from "react"
import {
  AppHeader,
  AppLayout,
  ApplicationIcon,
  Breadcrumbs,
  Button,
  DataTable,
  EmptyState,
  FileBrowser,
  FileGrid,
  IconButton,
  InspectorPanel,
  InspectorSection,
  KeyboardShortcut,
  ListView,
  NavigationList,
  PropertyGrid,
  SearchInput,
  SearchResults,
  SettingsGroup,
  SettingsLayout,
  SettingsPage,
  ThemeProvider,
  SettingsRow,
  Sidebar,
  SidebarSection,
  SplitPane,
  StatusBar,
  Switch,
  TerminalView,
  Toolbar,
  ToolbarSeparator,
  TreeView,
  Badge,
  Separator,
  type FileItem,
  type TreeNode,
  type TerminalLine,
} from "@wirtualize/wui"
import { formatBytes } from "@wirtualize/wui"
import { doc } from "./types"

function Frame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`h-[360px] w-full overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest ${className}`}
    >
      {children}
    </div>
  )
}

const fixtureFiles: FileItem[] = [
  { id: "design", name: "Design", kind: "folder", modified: "Today" },
  { id: "projects", name: "Projects", kind: "folder", modified: "Yesterday" },
  { id: "notes", name: "notes.md", kind: "file", size: 14_200, modified: "Today", mime: "text/markdown" },
  { id: "tokens", name: "wui.tokens.json", kind: "file", size: 22_400, modified: "2d ago", mime: "application/json" },
  { id: "shot", name: "desktop.png", kind: "file", size: 1_240_000, modified: "3d ago", mime: "image/png" },
  { id: "archive", name: "release.zip", kind: "file", size: 18_400_000, modified: "1w ago", mime: "application/zip" },
]

const navItems = [
  { id: "recent", label: "Recent", icon: "schedule" as const },
  { id: "projects", label: "Projects", icon: "folder" as const, badge: <Badge size="sm">6</Badge> },
  { id: "shared", label: "Shared", icon: "group" as const },
  { id: "trash", label: "Trash", icon: "delete" as const },
]

function AppLayoutDemo() {
  const [section, setSection] = React.useState("recent")
  return (
    <Frame>
      <AppLayout
        header={
          <AppHeader
            title="Project Atlas"
            subtitle="Workspace 1"
            icon="folder"
            leading={<IconButton icon="menu" label="Toggle navigation" size="icon-sm" />}
            actions={
              <>
                <IconButton icon="search" label="Search" size="icon-sm" />
                <Button size="sm" icon="add">New file</Button>
              </>
            }
          />
        }
        sidebar={
          <Sidebar>
            <SidebarSection label="Library">
              <NavigationList items={navItems} value={section} onValueChange={setSection} label="Library" />
            </SidebarSection>
            <SidebarSection label="Workspaces">
              <NavigationList
                items={[
                  { id: "ws1", label: "Workspace 1", icon: "looks_one" },
                  { id: "ws2", label: "Workspace 2", icon: "looks_two" },
                ]}
                value="ws1"
                label="Workspaces"
              />
            </SidebarSection>
          </Sidebar>
        }
        inspector={
          <InspectorPanel>
            <InspectorSection title="Details">
              <PropertyGrid
                groups={[{ id: "meta", items: [
                  { id: "kind", label: "Kind", value: "Folder" },
                  { id: "items", label: "Items", value: "24" },
                  { id: "size", label: "Size", value: "148 MB" },
                ] }]}
              />
            </InspectorSection>
          </InspectorPanel>
        }
        statusBar={<StatusBar>24 items · 148 MB selected</StatusBar>}
      >
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-md text-on-surface">Recent</h2>
            <Breadcrumbs items={[{ id: "home", label: "Home" }, { id: "atlas", label: "Project Atlas" }]} />
          </div>
          <FileGrid files={fixtureFiles} selectedIds={["notes"]} />
        </div>
      </AppLayout>
    </Frame>
  )
}

function AppHeaderDemo() {
  return (
    <Frame className="h-auto">
      <AppHeader
        title="Files"
        subtitle="Project Atlas"
        icon="folder"
        leading={<IconButton icon="arrow_back" label="Go back" size="icon-sm" />}
        actions={
          <>
            <IconButton icon="search" label="Search" size="icon-sm" />
            <IconButton icon="more_horiz" label="More actions" size="icon-sm" />
          </>
        }
      />
      <div className="p-4 text-body text-on-surface-variant">
        A unified header bar: leading navigation, icon, title, context and integrated actions.
      </div>
    </Frame>
  )
}

function ToolbarDemo() {
  return (
    <Frame className="h-auto">
      <Toolbar aria-label="Editor toolbar">
        <IconButton icon="undo" label="Undo" size="icon-sm" />
        <IconButton icon="redo" label="Redo" size="icon-sm" />
        <ToolbarSeparator />
        <IconButton icon="format_bold" label="Bold" size="icon-sm" />
        <IconButton icon="format_italic" label="Italic" size="icon-sm" />
        <IconButton icon="format_list_bulleted" label="Bulleted list" size="icon-sm" />
        <ToolbarSeparator />
        <IconButton icon="attach_file" label="Attach file" size="icon-sm" />
        <div className="ml-auto flex items-center gap-2 text-body-sm text-on-surface-variant">
          <span className="tabular">412 words</span>
          <Badge variant="success" dot>Saved</Badge>
        </div>
      </Toolbar>
      <div className="p-4 text-body text-on-surface-variant">Toolbar groups related actions with hairline separators.</div>
    </Frame>
  )
}

function SidebarDemo() {
  const [active, setActive] = React.useState("recent")
  return (
    <Frame className="h-auto w-full max-w-xs">
      <Sidebar className="h-[320px]">
        <SidebarSection label="Library">
          <NavigationList items={navItems} value={active} onValueChange={setActive} label="Library" />
        </SidebarSection>
        <SidebarSection label="System">
          <NavigationList
            items={[
              { id: "settings", label: "Settings", icon: "settings" },
              { id: "about", label: "About", icon: "info" },
            ]}
            value={active}
            onValueChange={setActive}
            label="System"
          />
        </SidebarSection>
      </Sidebar>
    </Frame>
  )
}

function InspectorDemo() {
  return (
    <Frame className="h-auto w-full max-w-sm">
      <InspectorPanel className="h-[320px]">
        <InspectorSection title="Window">
          <PropertyGrid
            groups={[
              { id: "w", items: [
                { id: "state", label: "State", value: <Badge variant="primary">Focused</Badge> },
                { id: "size", label: "Size", value: "880 × 560" },
                { id: "workspace", label: "Workspace", value: "1" },
              ] },
            ]}
          />
        </InspectorSection>
        <InspectorSection title="Effects">
          <SettingsRow label="Translucency" description="Tier 2 chrome">
            <Switch defaultChecked aria-label="Translucency" />
          </SettingsRow>
        </InspectorSection>
      </InspectorPanel>
    </Frame>
  )
}

function StatusBarDemo() {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
      <div className="h-24 bg-surface-container-lowest" />
      <StatusBar
        leading={<span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" />Connected</span>}
        trailing={<span className="tabular">UTF-8 · LF</span>}
      >
        <span>Project Atlas / src / window.tsx</span>
        <span className="tabular">Ln 42, Col 8</span>
      </StatusBar>
    </div>
  )
}

function SplitDemo() {
  return (
    <Frame className="h-[320px]">
      <SplitPane
        defaultRatio={0.42}
        label="Resize sidebar and editor"
        separatorClassName="bg-outline-variant/40"
      >
        <div className="flex h-full flex-col gap-1 border-r border-outline-variant/40 bg-surface-container-low p-3">
          <p className="text-label text-on-surface-variant">Explorer</p>
          {["window.tsx", "desktop.tsx", "dock.tsx", "tokens.css"].map((file) => (
            <div key={file} className="flex h-8 items-center gap-2 rounded-sm px-2 text-body text-on-surface">
              <span className="wui-icon text-[16px]">code</span>
              {file}
            </div>
          ))}
        </div>
        <div className="flex h-full flex-col bg-surface-container-lowest p-3 font-mono text-mono-md text-on-surface-variant">
          <p className="text-on-surface">export function Window() {"{"}</p>
          <p className="pl-4">const rect = geometry</p>
          <p className="pl-4">return &lt;section /&gt;</p>
          <p>{"}"}</p>
        </div>
      </SplitPane>
    </Frame>
  )
}

function BreadcrumbDemo() {
  const [path, setPath] = React.useState(["home", "projects", "atlas", "src"])
  const items = [
    { id: "home", label: "Home", icon: "home" as const },
    { id: "projects", label: "Projects" },
    { id: "atlas", label: "Project Atlas" },
    { id: "src", label: "src" },
  ]
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Breadcrumbs
        items={items}
        onNavigate={(id) => setPath((current) => current.slice(0, current.indexOf(id) + 1))}
      />
      <p className="text-body-sm text-on-surface-variant">Path: /{path.join("/")}</p>
    </div>
  )
}

const tableRows = fixtureFiles.map((file) => ({ ...file }))

function DataTableDemo() {
  const [selected, setSelected] = React.useState<string[]>(["notes"])
  return (
    <div className="w-full overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
      <DataTable
        ariaLabel="Project files"
        rows={tableRows}
        getRowId={(row) => row.id}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        columns={[
          { id: "name", header: "Name", sortValue: (row) => row.name, cell: (row) => <span className="flex items-center gap-2"><span className="wui-icon text-[16px] text-on-surface-variant">{row.kind === "folder" ? "folder" : "draft"}</span>{row.name}</span> },
          { id: "kind", header: "Kind", cell: (row) => row.kind === "folder" ? "Folder" : row.mime ?? "File" },
          { id: "size", header: "Size", align: "end", sortValue: (row) => row.size ?? 0, cell: (row) => <span className="tabular">{row.kind === "folder" ? "—" : formatBytes(row.size ?? 0)}</span> },
          { id: "modified", header: "Modified", align: "end", sortValue: (row) => row.modified ?? "", cell: (row) => row.modified },
        ]}
      />
    </div>
  )
}

function ListDemo() {
  const [selected, setSelected] = React.useState("notes")
  return (
    <div className="w-full max-w-md rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-1.5">
      <ListView
        label="Files"
        items={[
          { id: "notes", title: "notes.md", icon: "description", meta: "14 KB", subtitle: "Markdown" },
          { id: "tokens", title: "wui.tokens.json", icon: "data_object", meta: "22 KB", subtitle: "JSON" },
          { id: "shot", title: "desktop.png", icon: "image", meta: "1.2 MB", subtitle: "PNG image" },
          { id: "archive", title: "release.zip", icon: "folder_zip", meta: "18 MB", subtitle: "ZIP archive" },
        ]}
        selectedId={selected}
        onSelect={setSelected}
      />
    </div>
  )
}

const treeNodes: TreeNode[] = [
  { id: "src", label: "src", icon: "folder", children: [
    { id: "components", label: "components", icon: "folder", children: [
      { id: "button", label: "button.tsx", icon: "code" },
      { id: "window", label: "window.tsx", icon: "code" },
    ] },
    { id: "lib", label: "lib", icon: "folder", children: [{ id: "cn", label: "cn.ts", icon: "code" }] },
    { id: "index", label: "index.ts", icon: "code" },
  ] },
  { id: "tokens", label: "tokens", icon: "folder", children: [{ id: "wui", label: "wui.tokens.json", icon: "data_object" }] },
  { id: "readme", label: "README.md", icon: "description" },
]

function TreeDemo() {
  const [selected, setSelected] = React.useState("window")
  return (
    <div className="w-full max-w-sm rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-1.5">
      <TreeView nodes={treeNodes} defaultExpanded={["src", "components"]} selectedId={selected} onSelect={setSelected} label="Repository files" />
    </div>
  )
}

function FileGridDemo() {
  const [selected, setSelected] = React.useState<string[]>(["notes", "tokens"])
  return (
    <div className="w-full overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest">
      <FileGrid files={fixtureFiles} selectedIds={selected} onSelectedIdsChange={setSelected} />
      <div className="border-t border-outline-variant/40 px-3 py-1.5 text-body-sm text-on-surface-variant tabular">
        {selected.length} selected · {formatBytes(selected.reduce((total, id) => total + (fixtureFiles.find((file) => file.id === id)?.size ?? 0), 0))}
      </div>
    </div>
  )
}

function FileBrowserDemo() {
  const [path, setPath] = React.useState([
    { id: "home", label: "Home" },
    { id: "projects", label: "Projects" },
    { id: "atlas", label: "Project Atlas" },
  ])
  const [selected, setSelected] = React.useState<string[]>(["notes"])
  const [view, setView] = React.useState<"grid" | "list">("grid")
  return (
    <Frame className="h-[380px]">
      <FileBrowser
        files={fixtureFiles}
        path={path}
        onNavigate={(_, index) => setPath((current) => current.slice(0, index + 1))}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        onOpen={(file) => {
          if (file.kind === "folder") setPath((current) => [...current, { id: file.id, label: file.name }])
        }}
        canGoBack={path.length > 1}
        onBack={() => setPath((current) => current.slice(0, -1))}
        view={view}
        onViewChange={setView}
        onUp={() => setPath((current) => current.slice(0, -1))}
      />
    </Frame>
  )
}

function PropertyDemo() {
  return (
    <div className="w-full max-w-sm">
      <PropertyGrid
        groups={[
          { id: "file", title: "File", items: [
            { id: "name", label: "Name", value: "wui.tokens.json", icon: "data_object" },
            { id: "size", label: "Size", value: "22.4 KB" },
            { id: "kind", label: "Kind", value: "JSON document" },
            { id: "modified", label: "Modified", value: "2d ago" },
          ] },
          { id: "permissions", title: "Permissions", items: [
            { id: "owner", label: "Owner", value: "mel" },
            { id: "mode", label: "Mode", value: <span className="font-mono text-mono-sm">rw-r--r--</span> },
          ] },
        ]}
      />
    </div>
  )
}

function SettingsDemo() {
  const [section, setSection] = React.useState("appearance")
  const [effects, setEffects] = React.useState(true)
  return (
    <Frame>
      <SettingsLayout
        activeId={section}
        onNavigate={setSection}
        navigation={[
          { id: "appearance", label: "Appearance", icon: "palette" },
          { id: "windows", label: "Windows", icon: "window" },
          { id: "privacy", label: "Privacy", icon: "shield" },
        ]}
      >
        <SettingsPage title="Appearance" description="Theme and visual effects apply to this desktop instance.">
          <SettingsGroup title="Window chrome">
            <SettingsRow label="Rich visual effects" description="Layered glass and full motion" control={<Switch checked={effects} onCheckedChange={setEffects} aria-label="Rich visual effects" />} />
            <SettingsRow label="Density" description="Comfortable is the default" control={<Badge>Comfortable</Badge>} />
          </SettingsGroup>
          <SettingsGroup title="Wallpaper">
            <SettingsRow label="Aurora" description="Blue and mint layered gradient" control={<Badge variant="primary">Active</Badge>} />
          </SettingsGroup>
        </SettingsPage>
      </SettingsLayout>
    </Frame>
  )
}

function EmptyDemo() {
  return (
    <div className="w-full max-w-md rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest">
      <EmptyState
        icon="folder_open"
        title="No windows open in Workspace 2"
        description="Use the launcher or dock to open an application here."
        action={<Button size="sm" icon="apps">Open launcher</Button>}
      />
    </div>
  )
}

function KeyboardDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-3">
      <div className="flex items-center justify-between text-body text-on-surface">
        Open launcher <KeyboardShortcut binding="Mod+K" />
      </div>
      <Separator />
      <div className="flex items-center justify-between text-body text-on-surface">
        Close window <KeyboardShortcut binding="Alt+Shift+Q" />
      </div>
      <Separator />
      <div className="flex items-center justify-between text-body text-on-surface">
        Snap left <KeyboardShortcut binding="Alt+[" />
      </div>
    </div>
  )
}

const searchItems = [
  { id: "1", title: "Window manager", description: "Headless window state and geometry", category: "Architecture", icon: "window" as const },
  { id: "2", title: "Design tokens", description: "DTCG colors, type and spacing", category: "Design system", icon: "palette" as const },
  { id: "3", title: "Wallpaper", description: "Generated desktop backgrounds", category: "Desktop", icon: "image" as const },
  { id: "4", title: "Workspace switch", description: "Move between isolated window sets", category: "Desktop", icon: "space_dashboard" as const },
]

function SearchDemoResults() {
  const [query, setQuery] = React.useState("wind")
  return (
    <div className="w-full max-w-md">
      <SearchInput aria-label="Search documentation" value={query} onChange={(event) => setQuery(event.target.value)} onClear={() => setQuery("")} placeholder="Search documentation…" />
      <div className="mt-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-2">
        <SearchResults query={query} items={searchItems} activeId="1" />
      </div>
    </div>
  )
}

function TerminalDemo() {
  const [lines, setLines] = React.useState<TerminalLine[]>([
    { id: "1", kind: "command" as const, text: "wui --version" },
    { id: "2", kind: "output" as const, text: "wirtualize-wui 0.1.0" },
    { id: "3", kind: "command" as const, text: "pnpm validate" },
    { id: "4", kind: "success" as const, text: "Token validation passed: 44 color roles × 2 themes" },
    { id: "5", kind: "output" as const, text: "Design validation passed across 71 source files." },
  ])
  return (
    <Frame className="h-[300px]">
      <TerminalView
        lines={lines}
        cwd="~/wui"
        onSubmit={(command) => {
          setLines((current) => [
            ...current,
            { id: `${current.length + 1}`, kind: "command", text: command },
            { id: `${current.length + 2}`, kind: command === "clear" ? "muted" : "output", text: command === "help" ? "Available demo commands: help, clear" : command === "clear" ? "Screen cleared in a real host." : `demo: ${command}` },
          ])
        }}
      />
    </Frame>
  )
}

function AppIconDemo() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <ApplicationIcon icon="folder" name="Files" size={64} tone="tertiary" />
      <ApplicationIcon icon="settings" name="Settings" size={44} tone="primary" />
      <ApplicationIcon icon="edit_note" name="Editor" size={40} tone="secondary" />
      <ApplicationIcon icon="calculate" name="Calculator" size={36} tone="warning" />
      <ApplicationIcon icon="monitoring" name="Monitor" size={44} tone="success" />
    </div>
  )
}

export const applicationDocs = [
  doc({
    slug: "app-layout",
    title: "AppLayout",
    description:
      "Container-first application shell with header, optional sidebar, inspector, content and status bar. Collapses by container width, not viewport.",
    category: "Application",
    status: "stable",
    exports: ["AppLayout"],
    examples: [
      {
        title: "Three-pane application",
        description: "The sidebar appears at 520px container width and the inspector at 900px.",
        code: `<AppLayout header={<AppHeader title="Files" />} sidebar={<Sidebar>…</Sidebar>} inspector={<InspectorPanel>…</InspectorPanel>} statusBar={<StatusBar>…</StatusBar>}>…</AppLayout>`,
        Demo: AppLayoutDemo,
      },
    ],
    props: [
      { name: "header / sidebar / inspector / statusBar", type: "ReactNode", description: "Composable regions; omit any region you do not need." },
      { name: "sidebarWidth", type: "number", default: "220", description: "Sidebar width in px." },
      { name: "inspectorWidth", type: "number", default: "288", description: "Inspector width in px." },
      { name: "sidebarCollapsed / inspectorCollapsed", type: "boolean", description: "Force-hide a region while preserving state." },
    ],
    accessibility: [
      "Uses main/aside landmarks with accessible labels.",
      "Sidebar and inspector are hidden below their container thresholds; provide a visible way to open them.",
      "The component makes no viewport assumptions, so it works inside windows and panes.",
    ],
  }),
  doc({
    slug: "app-header",
    title: "AppHeader",
    description: "Unified 40px header bar with leading navigation, title, context and integrated actions.",
    category: "Application",
    status: "stable",
    exports: ["AppHeader"],
    examples: [
      {
        title: "Unified header",
        code: `<AppHeader title="Files" subtitle="Project Atlas" icon="folder" actions={<IconButton icon="search" label="Search" />} />`,
        Demo: AppHeaderDemo,
      },
    ],
    props: [
      { name: "title", type: "ReactNode", description: "Primary window/application title." },
      { name: "subtitle", type: "ReactNode", description: "Context shown at wider container widths." },
      { name: "icon / leading / actions / center", type: "ReactNode", description: "Composable header regions." },
      { name: "floating", type: "boolean", default: "false", description: "Tier 2 chrome for fullscreen windows." },
    ],
    accessibility: [
      "Renders an h1 for the application title in the owning window.",
      "Icon-only actions need labels.",
      "Do not stack a second toolbar with duplicate actions.",
    ],
  }),
  doc({
    slug: "toolbar",
    title: "Toolbar",
    description: "Compact action bar for document tools and view controls, with hairline group separators.",
    category: "Application",
    status: "stable",
    exports: ["Toolbar", "ToolbarSeparator"],
    examples: [
      {
        title: "Editor toolbar",
        code: `<Toolbar aria-label="Editor toolbar"><IconButton icon="undo" label="Undo" /><ToolbarSeparator /><IconButton icon="format_bold" label="Bold" /></Toolbar>`,
        Demo: ToolbarDemo,
      },
    ],
    props: [
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Layout axis and aria-orientation." },
    ],
    accessibility: [
      "Uses role=toolbar; provide an aria-label.",
      "Group related actions and use separators for scannability.",
      "Toolbar controls remain individually focusable; WUI does not force roving focus.",
    ],
  }),
  doc({
    slug: "sidebar",
    title: "Sidebar & navigation",
    description: "Navigation pane with labeled sections and an accessible single-selection list.",
    category: "Navigation",
    status: "stable",
    exports: ["Sidebar", "SidebarSection", "NavigationList", "NavigationItem"],
    examples: [
      {
        title: "Library navigation",
        code: `<Sidebar><SidebarSection label="Library"><NavigationList items={items} value={active} onValueChange={setActive} /></SidebarSection></Sidebar>`,
        Demo: SidebarDemo,
      },
    ],
    props: [
      { name: "NavigationList.items", type: "NavigationItem[]", required: true, description: "id, label, optional icon, badge, description and disabled." },
      { name: "NavigationList.value / onValueChange", type: "string / (id: string) => void", description: "Controlled selection." },
      { name: "SidebarSection.label / action", type: "ReactNode", description: "Section heading and trailing action." },
    ],
    accessibility: [
      "Arrow keys move selection; Home/End jump to bounds.",
      "Active items expose aria-current=page.",
      "Sidebar collapses below 520px container width; pair with a visible drawer trigger.",
    ],
  }),
  doc({
    slug: "inspector-panel",
    title: "InspectorPanel",
    description: "Right-hand contextual pane for properties and secondary controls.",
    category: "Application",
    status: "stable",
    exports: ["InspectorPanel", "InspectorSection"],
    examples: [
      {
        title: "Window inspector",
        code: `<InspectorPanel><InspectorSection title="Window"><PropertyGrid groups={groups} /></InspectorSection></InspectorPanel>`,
        Demo: InspectorDemo,
      },
    ],
    props: [
      { name: "InspectorSection.title", type: "string", required: true, description: "Section heading." },
      { name: "InspectorSection.action", type: "ReactNode", description: "Optional trailing action." },
    ],
    accessibility: [
      "Labeled aside region when composed inside AppLayout.",
      "Hide the inspector below 900px; keep its controls reachable through a sheet.",
    ],
  }),
  doc({
    slug: "status-bar",
    title: "StatusBar",
    description: "Dense footer for counts, connection state, encoding, cursor position and sync status.",
    category: "Application",
    status: "stable",
    exports: ["StatusBar"],
    examples: [
      {
        title: "Editor status",
        code: `<StatusBar leading={<>Connected</>} trailing={<>UTF-8 · LF</>}>Ln 42, Col 8</StatusBar>`,
        Demo: StatusBarDemo,
      },
    ],
    props: [
      { name: "leading / trailing", type: "ReactNode", description: "Pinned edge content." },
      { name: "children", type: "ReactNode", description: "Central, truncating content." },
    ],
    accessibility: [
      "Status changes should also be announced when they matter; a footer alone is not a live region.",
      "Use tabular numerals for metrics.",
    ],
  }),
  doc({
    slug: "split-pane",
    title: "SplitPane & ResizablePanel",
    description: "Pointer- and keyboard-resizable panes with rAF-coalesced updates and accessible separators.",
    category: "Application",
    status: "stable",
    exports: ["SplitPane", "ResizablePanelGroup", "ResizablePanel", "ResizableHandle"],
    examples: [
      {
        title: "Resizable editor",
        description: "Drag the separator or focus it and use arrow keys.",
        code: `<SplitPane defaultRatio={0.42} label="Resize sidebar"><Explorer /><Editor /></SplitPane>`,
        Demo: SplitDemo,
      },
    ],
    props: [
      { name: "defaultRatio / ratio / onRatioChange", type: "number / number / (ratio: number) => void", description: "Uncontrolled or controlled split." },
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Split axis." },
      { name: "minRatio / maxRatio", type: "number", default: "0.15 / 0.85", description: "Clamp range." },
      { name: "ResizablePanelGroup.direction", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Multi-panel axis." },
    ],
    accessibility: [
      "The separator is focusable with role=separator and aria-valuenow/min/max.",
      "Arrow keys resize by 2%; Shift+Arrow by 10%; Home/End jump to bounds.",
      "Provide a non-drag way to reach content in either pane.",
    ],
  }),
  doc({
    slug: "breadcrumbs",
    title: "Breadcrumbs",
    description: "Hierarchical path navigation with a current-page announcement.",
    category: "Navigation",
    status: "stable",
    exports: ["Breadcrumbs"],
    examples: [
      {
        title: "File path",
        code: `<Breadcrumbs items={path} onNavigate={(id, index) => navigate(index)} />`,
        Demo: BreadcrumbDemo,
      },
    ],
    props: [
      { name: "items", type: "BreadcrumbItem[]", required: true, description: "id, label and optional icon." },
      { name: "onNavigate", type: "(id: string, index: number) => void", description: "Called for any non-current crumb." },
    ],
    accessibility: [
      "Uses nav aria-label=breadcrumb and an ordered list.",
      "The final crumb exposes aria-current=page.",
      "Long paths should truncate the middle, not the current location.",
    ],
  }),
  doc({
    slug: "data-table",
    title: "DataTable",
    description: "Accessible data table with sorting, multi-selection, sticky headers and row activation.",
    category: "Data",
    status: "stable",
    exports: ["DataTable", "DataColumn"],
    examples: [
      {
        title: "Selectable file table",
        description: "Click a header to sort ascending, again for descending, again to clear.",
        code: `<DataTable ariaLabel="Project files" rows={rows} getRowId={(row) => row.id} columns={columns} />`,
        Demo: DataTableDemo,
      },
    ],
    props: [
      { name: "columns", type: "DataColumn<T>[]", required: true, description: "Header, cell renderer, optional sortValue and alignment." },
      { name: "rows / getRowId", type: "T[] / (row: T) => string", required: true, description: "Data and stable identity." },
      { name: "selectedIds / onSelectedIdsChange", type: "string[] / (ids: string[]) => void", description: "Enables selection." },
      { name: "onRowOpen", type: "(row: T) => void", description: "Row click and Enter activation." },
      { name: "dense", type: "boolean", default: "false", description: "Compact row padding." },
    ],
    accessibility: [
      "Native table semantics, scope=col and aria-sort.",
      "Selection uses labeled checkboxes with an indeterminate header state.",
      "Rows with onRowOpen are focusable and activate with Enter.",
      "Virtualization is not yet included; very large data sets need host virtualization.",
    ],
  }),
  doc({
    slug: "list-view",
    title: "ListView",
    description: "Single- or multi-select list with icons, metadata and roving keyboard focus.",
    category: "Data",
    status: "stable",
    exports: ["ListView", "ListItem"],
    examples: [
      { title: "File list", code: `<ListView items={items} selectedId={selected} onSelect={setSelected} />`, Demo: ListDemo },
    ],
    props: [
      { name: "items", type: "ListItem[]", required: true, description: "id, title, subtitle, icon, meta and trailing content." },
      { name: "selectedId / onSelect", type: "string / (id: string) => void", description: "Single selection." },
      { name: "selectedIds / onSelectedIdsChange", type: "string[] / (ids: string[]) => void", description: "Multi-selection mode." },
      { name: "onActivate", type: "(id: string) => void", description: "Double-click or Enter." },
    ],
    accessibility: [
      "Uses listbox/option semantics with aria-selected.",
      "Arrow keys, Home and End move the selection.",
      "Multi-select uses Space to toggle.",
    ],
  }),
  doc({
    slug: "tree-view",
    title: "TreeView",
    description: "Keyboard-navigable tree for repositories, settings hierarchies and nested navigation.",
    category: "Data",
    status: "stable",
    exports: ["TreeView", "TreeNode"],
    examples: [
      { title: "Repository tree", code: `<TreeView nodes={nodes} selectedId={selected} onSelect={setSelected} defaultExpanded={["src"]} />`, Demo: TreeDemo },
    ],
    props: [
      { name: "nodes", type: "TreeNode[]", required: true, description: "Recursive id/label/icon/children data." },
      { name: "defaultExpanded", type: "string[]", description: "Initially expanded node ids." },
      { name: "selectedId / onSelect", type: "string / (id: string) => void", description: "Selection." },
    ],
    accessibility: [
      "Uses role=tree/treeitem with aria-level, aria-expanded, aria-posinset and aria-setsize.",
      "Right/Left expand, collapse or move to parent; Enter/Space toggles.",
      "Up/Down/Home/End traverse visible nodes.",
    ],
  }),
  doc({
    slug: "file-grid",
    title: "FileGrid",
    description: "Responsive icon grid for files and folders with multi-selection and double-click open.",
    category: "Data",
    status: "stable",
    exports: ["FileGrid", "FileItem", "fileIcon"],
    examples: [
      { title: "Selected files", code: `<FileGrid files={files} selectedIds={selected} onSelectedIdsChange={setSelected} />`, Demo: FileGridDemo },
    ],
    props: [
      { name: "files", type: "FileItem[]", required: true, description: "Name, kind, optional icon/mime/size/modified/thumbnail." },
      { name: "selectedIds / onSelectedIdsChange", type: "string[] / (ids: string[]) => void", description: "Selection." },
      { name: "onOpen", type: "(file: FileItem) => void", description: "Double-click or Enter." },
    ],
    accessibility: [
      "Uses listbox/option semantics with aria-multiselectable.",
      "Every tile is a native button with a visible focus ring.",
      "Touch targets grow with the Touch density profile.",
    ],
  }),
  doc({
    slug: "file-browser",
    title: "FileBrowser",
    description:
      "Composable file manager: toolbar, history, breadcrumbs, filtering, grid/list views, selection and status. Purely data-driven.",
    category: "Data",
    status: "stable",
    exports: ["FileBrowser"],
    examples: [
      {
        title: "Project files",
        description: "Double-click a folder to navigate; filter with the search field.",
        code: `<FileBrowser files={files} path={path} onNavigate={...} onOpen={...} selectedIds={selected} onSelectedIdsChange={setSelected} />`,
        Demo: FileBrowserDemo,
      },
    ],
    props: [
      { name: "files / path", type: "FileItem[] / { id, label }[]", required: true, description: "Current folder contents and breadcrumb trail." },
      { name: "onNavigate / onOpen / onUp / onBack / onForward", type: "callbacks", description: "Host owns navigation history and content." },
      { name: "view / onViewChange", type: '"grid" | "list"', description: "Controlled view; uncontrolled when omitted." },
      { name: "searchable", type: "boolean", default: "true", description: "Filename filtering field." },
    ],
    accessibility: [
      "All actions are buttons with labels; breadcrumbs expose the current page.",
      "Selection is announced through listbox/option semantics.",
      "The component never accesses the filesystem; hosts supply data and callbacks.",
    ],
    limitations: ["No built-in drag-and-drop or multi-range selection yet."],
  }),
  doc({
    slug: "property-grid",
    title: "PropertyGrid",
    description: "Read-only definition list for object metadata and inspector details.",
    category: "Data",
    status: "stable",
    exports: ["PropertyGrid", "PropertyGroup", "PropertyItem"],
    examples: [
      { title: "File metadata", code: `<PropertyGrid groups={[{ id: "file", title: "File", items }]} />`, Demo: PropertyDemo },
    ],
    props: [
      { name: "groups", type: "PropertyGroup[]", required: true, description: "Grouped label/value items with optional icons." },
      { name: "label", type: "string", default: '"Properties"', description: "Accessible fallback label." },
    ],
    accessibility: [
      "Renders semantic dl/dt/dd pairs.",
      "Values can be rich content, but keep them readable as text.",
    ],
  }),
  doc({
    slug: "settings",
    title: "Settings",
    description: "Settings layout, page, group and row primitives with progressive disclosure and clear control alignment.",
    category: "Application",
    status: "stable",
    exports: ["SettingsLayout", "SettingsPage", "SettingsGroup", "SettingsRow"],
    examples: [
      { title: "Appearance settings", code: `<SettingsLayout navigation={nav} activeId={id} onNavigate={setId}><SettingsPage title="Appearance">…</SettingsPage></SettingsLayout>`, Demo: SettingsDemo },
    ],
    props: [
      { name: "SettingsLayout.navigation / activeId / onNavigate", type: "NavigationItem[] / string / (id) => void", required: true, description: "Section navigation." },
      { name: "SettingsPage.title / description / icon", type: "ReactNode", description: "Page header." },
      { name: "SettingsGroup.title / description", type: "string", description: "Group heading above a hairline card." },
      { name: "SettingsRow.label / description / control / htmlFor", type: "ReactNode", description: "Row content and associated control." },
    ],
    accessibility: [
      "Settings navigation uses the accessible NavigationList.",
      "Use htmlFor when the label should focus its control.",
      "Rows remain readable at compact density; labels never truncate controls.",
    ],
  }),
  doc({
    slug: "empty-state",
    title: "EmptyState",
    description: "Calm empty-state pattern with icon, direct title, explanation and one recovery action.",
    category: "Feedback",
    status: "stable",
    exports: ["EmptyState"],
    examples: [
      { title: "Empty workspace", code: `<EmptyState title="No windows open" description="Use the launcher." action={<Button>Open launcher</Button>} />`, Demo: EmptyDemo },
    ],
    props: [
      { name: "title", type: "string", required: true, description: "Direct statement of the state." },
      { name: "description", type: "string", description: "What the user can do next." },
      { name: "icon", type: "string", description: "Material Symbols glyph." },
      { name: "action", type: "ReactNode", description: "Single primary recovery action." },
    ],
    accessibility: [
      "Copy is calm and specific: “No windows open in Workspace 2”, never “Oops!”.",
      "Do not imply an error when the state is simply empty.",
      "The action must be keyboard reachable like any button.",
    ],
  }),
  doc({
    slug: "keyboard-shortcut",
    title: "KeyboardShortcut",
    description: "Platform-aware keycap display derived from the same binding string used for dispatch.",
    category: "Application",
    status: "stable",
    exports: ["KeyboardShortcut"],
    examples: [
      { title: "Platform-aware hints", code: `<KeyboardShortcut binding="Mod+K" />`, Demo: KeyboardDemo },
    ],
    props: [
      { name: "binding", type: "string", required: true, description: "Binding syntax such as Mod+K or Alt+Shift+Q." },
      { name: "platform", type: "Platform", description: "Force mac/windows/linux/unknown for SSR or tests." },
    ],
    accessibility: [
      "Uses semantic kbd output.",
      "The hint supplements a visible action; never the only representation.",
    ],
  }),
  doc({
    slug: "search-results",
    title: "SearchResults",
    description: "Grouped, fuzzy-highlighted results with roving selection for launchers and documentation search.",
    category: "Data",
    status: "stable",
    exports: ["SearchResults", "SearchResultItem"],
    examples: [
      { title: "Documentation search", description: "Matches are highlighted and grouped by category.", code: `<SearchResults query={query} items={items} activeId={id} onSelect={...} />`, Demo: SearchDemoResults },
    ],
    props: [
      { name: "query", type: "string", required: true, description: "Fuzzy query." },
      { name: "items", type: "SearchResultItem[]", required: true, description: "Title, description, category, icon and metadata." },
      { name: "activeId / onActiveChange / onSelect", type: "string / callbacks", description: "Selection and activation." },
    ],
    accessibility: [
      "Renders labeled groups of native buttons inside a keyboard-navigable list; the active result exposes aria-current.",
      "Arrow keys move focus between results; Enter or Space activates the focused result.",
      "Highlighting is visual; result titles remain plain text to assistive technology.",
    ],
  }),
  doc({
    slug: "terminal-view",
    title: "TerminalView",
    description: "Presentational terminal surface with semantic line kinds, command input and auto-scroll. It executes nothing.",
    category: "Data",
    status: "stable",
    exports: ["TerminalView", "TerminalLine"],
    examples: [
      { title: "Demo shell", description: "Try `help` or `clear`. This demo is not connected to an operating system.", code: `<TerminalView lines={lines} cwd="~/wui" onSubmit={run} />`, Demo: TerminalDemo },
    ],
    props: [
      { name: "lines", type: "TerminalLine[]", required: true, description: "id, kind (command/output/error/success/muted) and text." },
      { name: "onSubmit", type: "(command: string) => void", description: "Adds a command input when provided." },
      { name: "prompt / cwd", type: "string", default: '"$" / "~"', description: "Prompt glyph and working directory label." },
      { name: "autoScroll", type: "boolean", default: "true", description: "Keeps the newest line in view." },
    ],
    accessibility: [
      "Output is a polite live log; command input has a label.",
      "Do not use color alone to distinguish errors; the text carries meaning.",
      "Hosts implement command execution; WUI provides presentation only.",
    ],
  }),
  doc({
    slug: "application-icon",
    title: "ApplicationIcon",
    description: "Rounded application tile with semantic tone, size scale and optional image.",
    category: "Application",
    status: "stable",
    exports: ["ApplicationIcon"],
    examples: [
      { title: "Application icons", code: `<ApplicationIcon icon="folder" name="Files" size={44} tone="tertiary" />`, Demo: AppIconDemo },
    ],
    props: [
      { name: "icon", type: "string", required: true, description: "Material Symbols glyph." },
      { name: "name", type: "string", description: "Accessible name; omit for decorative usage with adjacent text." },
      { name: "size", type: "32 | 36 | 40 | 44 | 48 | 64", default: "44", description: "Square size." },
      { name: "tone", type: '"neutral" | "primary" | "secondary" | "tertiary" | "success" | "warning" | "error"', default: '"primary"', description: "Semantic container tone." },
      { name: "image", type: "string", description: "Optional image source; replaces the glyph." },
    ],
    accessibility: [
      "With name, the tile exposes role=img and an accessible label.",
      "Without name it is decorative and must sit beside a visible label.",
    ],
  }),
  doc({
    slug: "theme-provider",
    title: "ThemeProvider",
    description:
      "Scoped theme surface for light/dark, density, effects and contrast. Multiple providers can coexist without touching the document.",
    category: "Application",
    status: "stable",
    exports: ["ThemeProvider", "useWuiTheme", "usePrefersReducedMotion"],
    examples: [
      {
        title: "Scoped themes side by side",
        description: "Both panels use the same components; only the scoped theme attributes differ.",
        code: `<ThemeProvider theme="dark" density="compact">\n  <Panel />\n</ThemeProvider>\n<ThemeProvider theme="light" effects="performance">\n  <Panel />\n</ThemeProvider>`,
        Demo: function ThemeProviderDemo() {
          return (
            <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              <ThemeProvider theme="dark" density="compact" className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 p-3">
                <p className="pb-2 text-label text-on-surface-variant">Dark · compact</p>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm">Primary</Button>
                  <Button size="sm" variant="outline">Outline</Button>
                  <Badge variant="success" dot>Running</Badge>
                </div>
              </ThemeProvider>
              <ThemeProvider theme="light" effects="performance" className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 p-3">
                <p className="pb-2 text-label text-on-surface-variant">Light · performance</p>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm">Primary</Button>
                  <Button size="sm" variant="outline">Outline</Button>
                  <Badge variant="success" dot>Running</Badge>
                </div>
              </ThemeProvider>
            </div>
          )
        },
      },
    ],
    props: [
      { name: "theme", type: '"light" | "dark" | "system"', default: '"system"', description: "Theme preference; system follows the parent or OS." },
      { name: "density", type: '"compact" | "comfortable" | "touch"', default: '"comfortable"', description: "Density profile. Coarse pointers default to touch." },
      { name: "effects", type: '"rich" | "balanced" | "performance"', default: '"rich"', description: "Visual-effects profile." },
      { name: "contrast", type: '"normal" | "high"', default: '"normal"', description: "High-contrast override." },
      { name: "applyToDocument", type: "boolean", default: "false", description: "Mirror attributes onto html for portal/full-page consumers." },
    ],
    accessibility: [
      "Theme attributes are applied to a scoped wrapper; the library never resets the document or installs global styles.",
      "Nested providers inherit the parent theme, density, effects and contrast until overridden.",
      "useWuiTheme throws when used outside a provider, making missing scopes explicit.",
    ],
  }),
]
