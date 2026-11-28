import * as React from "react"
import { Link } from "react-router-dom"
import {
  Badge,
  Button,
  CommandPalette,
  FileBrowser,
  Icon,
  ListView,
  SettingsGroup,
  SettingsRow,
  SplitPane,
  Switch,
  formatRelativeTime,
  useWuiTheme,
  type CommandItem,
  type FileItem,
  type ListItem,
} from "@wirtualize/wui"
import { DesktopProvider, WorkspaceSwitcher, useDesktop, useDesktopState } from "@wirtualize/wui-desktop"
import { Callout, CodeBlock, PageHeader, SectionHeading } from "../../components/page"

const REPO_URL = "https://github.com/wirtualize/wui"

/* ---------------------------------------------------------------- examples */

function Recipe({
  title,
  description,
  filename,
  code,
  children,
}: {
  title: string
  description: string
  filename: string
  code: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest">
      <header className="border-b border-outline-variant/60 px-4 py-3">
        <h3 className="text-title-lg text-on-surface">{title}</h3>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">{description}</p>
      </header>
      <div className="border-b border-outline-variant/60 bg-surface-container/30 p-3">{children}</div>
      <CodeBlock code={code} filename={filename} language="tsx" compact />
    </section>
  )
}

const fileFixtures: FileItem[] = [
  { id: "design", name: "Design", kind: "folder", modified: "2m ago" },
  { id: "engineering", name: "Engineering", kind: "folder", modified: "1h ago" },
  { id: "research", name: "Research", kind: "folder", modified: "Yesterday" },
  { id: "tokens", name: "tokens.json", kind: "file", size: 8192, modified: "2m ago" },
  { id: "window", name: "window.tsx", kind: "file", size: 24576, modified: "12m ago" },
  { id: "notes", name: "release-notes.md", kind: "file", size: 3072, modified: "Yesterday" },
]

function FilesRecipe() {
  const [selected, setSelected] = React.useState<string[]>(["tokens"])
  return (
    <div className="h-64 overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
      <FileBrowser
        files={fileFixtures}
        path={[
          { id: "home", label: "Home" },
          { id: "atlas", label: "Project Atlas" },
        ]}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        title="Project Atlas"
        aria-label="Example project files"
      />
    </div>
  )
}

function SettingsRecipe() {
  const [sync, setSync] = React.useState(true)
  const [effects, setEffects] = React.useState<"rich" | "balanced" | "performance">("rich")
  return (
    <SettingsGroup title="Workspace" description="A composed settings surface with real controls.">
      <SettingsRow
        icon="sync"
        label="Sync workspace"
        description="Keep windows and workspaces on this device."
        control={<Switch checked={sync} onCheckedChange={setSync} aria-label="Sync workspace" />}
      />
      <SettingsRow
        icon="auto_awesome"
        label="Visual effects"
        description="Chrome blur and wallpaper tint."
        control={
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setEffects((current) =>
                current === "rich" ? "balanced" : current === "balanced" ? "performance" : "rich",
              )
            }
          >
            {effects}
          </Button>
        }
      />
      <SettingsRow
        icon="notifications"
        label="Notifications"
        description="Inline banners and the system tray."
        control={<Badge variant="success" dot>On</Badge>}
      />
    </SettingsGroup>
  )
}

const commandItems: CommandItem[] = [
  {
    id: "open-files",
    label: "Open Files",
    description: "Browse the project workspace",
    category: "Applications",
    icon: "folder",
    shortcut: "Ctrl F",
    onSelect: () => undefined,
  },
  {
    id: "open-settings",
    label: "Open settings",
    description: "Appearance, density and effects",
    category: "Applications",
    icon: "settings",
    onSelect: () => undefined,
  },
  {
    id: "new-workspace",
    label: "Create workspace",
    description: "Add an empty workspace",
    category: "Workspaces",
    icon: "add_box",
    onSelect: () => undefined,
  },
  {
    id: "toggle-theme",
    label: "Switch to light theme",
    category: "Desktop",
    icon: "light_mode",
    onSelect: () => undefined,
  },
]

function CommandRecipe() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button icon="search" onClick={() => setOpen(true)}>
          Open command palette
        </Button>
        <span className="text-body-sm text-on-surface-variant">
          Tier 3 glass, fuzzy matched, keyboard driven.
        </span>
      </div>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={commandItems}
        label="Example command palette"
      />
    </>
  )
}

const editorFiles: ListItem[] = [
  { id: "window", title: "window.tsx", subtitle: "TypeScript", icon: "code" },
  { id: "geometry", title: "geometry.ts", subtitle: "TypeScript", icon: "code" },
  { id: "tokens", title: "tokens.json", subtitle: "JSON", icon: "data_object" },
  { id: "design", title: "DESIGN.md", subtitle: "Markdown", icon: "description" },
]

const editorSources: Record<string, string> = {
  window: `export function Window({ window }: WindowProps) {
  const rect = window.geometry

  return (
    <section
      role="dialog"
      aria-label={window.title}
      style={{ transform: \`translate3d(\${rect.x}px, \${rect.y}px, 0)\` }}
    >
      <WindowHeader title={window.title} />
    </section>
  )
}`,
  geometry: `export const snapZoneGeometry = (
  zone: SnapZone,
  bounds: Bounds,
  gap: number,
): Rect => {
  // halves, thirds, quadrants, maximize
}`,
  tokens: `{
  "color": { "light": { "primary": { "$value": "…" } } },
  "duration": { "surface-enter": { "$value": 180 } }
}`,
  design: `## Surfaces

Tier 1 interiors stay crisp and near-opaque.
Tier 2 chrome may use layered glass.`,
}

function EditorRecipe() {
  const [selected, setSelected] = React.useState("window")
  const source = editorSources[selected] ?? ""
  return (
    <div className="flex h-64 overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
      <SplitPane defaultRatio={0.32} minRatio={0.22} maxRatio={0.5} label="Resize outline and editor">
        <div className="h-full bg-surface-low p-2">
          <ListView
            items={editorFiles}
            selectedId={selected}
            onSelect={setSelected}
            label="Editor files"
          />
        </div>
        <div className="flex h-full flex-col bg-surface-lowest">
          <div className="flex h-8 items-center gap-2 border-b border-outline-variant/60 px-2.5">
            <Icon name="code" size={14} className="text-tertiary" />
            <span className="text-body-sm text-on-surface">
              {editorFiles.find((file) => file.id === selected)?.title}
            </span>
            <Badge variant="neutral" size="sm" className="ml-auto">
              Read-only
            </Badge>
          </div>
          <pre className="wui-scroll flex-1 overflow-auto p-2.5 font-mono text-mono-sm text-on-surface">
            {source}
          </pre>
        </div>
      </SplitPane>
    </div>
  )
}

function NotificationsRecipeInner() {
  const { store } = useDesktop()
  const state = useDesktopState()
  const seeded = React.useRef(false)

  React.useEffect(() => {
    if (seeded.current) return
    seeded.current = true
    store.pushNotification({
      appId: "system",
      title: "Workspace restored",
      body: "Three windows returned to workspace 2.",
      icon: "restore",
    })
  }, [store])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          icon="notifications"
          onClick={() =>
            store.pushNotification({
              appId: "files",
              title: "Upload complete",
              body: "tokens.json finished uploading.",
              icon: "cloud_done",
            })
          }
        >
          Send test notification
        </Button>
        <Button size="sm" variant="ghost" onClick={() => store.markNotificationsRead()}>
          Mark all read
        </Button>
        <Badge variant="neutral" className="ml-auto">
          {state.notifications.filter((notification) => !notification.read).length} unread
        </Badge>
      </div>
      <div className="flex flex-col gap-1.5">
        {state.notifications.slice(0, 3).map((notification) => (
          <article
            key={notification.id}
            className="flex items-start gap-2.5 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-2.5"
          >
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-surface-container text-on-surface-variant">
              <Icon name={notification.icon ?? "notifications"} size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-body font-medium text-on-surface">{notification.title}</p>
                {!notification.read ? (
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="Unread" />
                ) : null}
              </div>
              {notification.body ? (
                <p className="line-clamp-1 text-body-sm text-on-surface-variant">{notification.body}</p>
              ) : null}
              <p className="text-[11px] text-on-surface-variant">
                {formatRelativeTime(notification.createdAt)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function NotificationsRecipe() {
  const { resolvedTheme, density, effects } = useWuiTheme()
  return (
    <DesktopProvider
      workspaceCount={1}
      enableShortcuts={false}
      defaultAppearance={{ theme: resolvedTheme, density, effects }}
    >
      <NotificationsRecipeInner />
    </DesktopProvider>
  )
}

function WorkspaceRecipeInner() {
  const { store } = useDesktop()
  const state = useDesktopState()
  const active = state.workspaces.find((workspace) => workspace.id === state.activeWorkspaceId)
  const count = state.windows.filter((window) => window.workspaceId === active?.id).length

  return (
    <div className="flex flex-wrap items-center gap-3">
      <WorkspaceSwitcher />
      <Button
        size="sm"
        variant="outline"
        icon="add"
        onClick={() => {
          const id = store.createWorkspace()
          store.switchWorkspace(id)
        }}
      >
        New workspace
      </Button>
      <span className="text-body-sm text-on-surface-variant">
        Workspace {active?.name ?? "—"} · <span className="tabular">{count}</span> windows
      </span>
    </div>
  )
}

function WorkspaceRecipe() {
  const { resolvedTheme, density, effects } = useWuiTheme()
  return (
    <DesktopProvider
      workspaceCount={3}
      enableShortcuts={false}
      defaultAppearance={{ theme: resolvedTheme, density, effects }}
    >
      <WorkspaceRecipeInner />
    </DesktopProvider>
  )
}

export function ExamplesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Examples"
        description="Compositions assembled from the real components. Each preview is live; the code is the same code the preview runs, trimmed for the page."
        badges={
          <>
            <Badge variant="outline">6 recipes</Badge>
            <Badge variant="success" dot>
              Live previews
            </Badge>
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <Recipe
          title="File manager"
          description="Breadcrumbs, filtering, grid/list switching and a selection status bar from one FileBrowser."
          filename="FilesApp.tsx"
          code={`const [selected, setSelected] = React.useState<string[]>(["tokens"])

<FileBrowser
  files={files}
  path={[
    { id: "home", label: "Home" },
    { id: "atlas", label: "Project Atlas" },
  ]}
  selectedIds={selected}
  onSelectedIdsChange={setSelected}
  title="Project Atlas"
/>`}
        >
          <FilesRecipe />
        </Recipe>

        <Recipe
          title="Settings"
          description="SettingsGroup and SettingsRow compose product settings without a new variant. The control slot accepts any primitive."
          filename="SettingsApp.tsx"
          code={`<SettingsGroup title="Workspace" description="A composed settings surface.">
  <SettingsRow
    icon="sync"
    label="Sync workspace"
    description="Keep windows and workspaces on this device."
    control={<Switch checked={sync} onCheckedChange={setSync} aria-label="Sync workspace" />}
  />
  <SettingsRow
    icon="auto_awesome"
    label="Visual effects"
    control={<Button size="sm" variant="outline">{effects}</Button>}
  />
</SettingsGroup>`}
        >
          <SettingsRecipe />
        </Recipe>

        <Recipe
          title="Command launcher"
          description="A Raycast-style palette: Tier 3 glass, grouped fuzzy results, active descendant and a visible trigger."
          filename="Launcher.tsx"
          code={`const [open, setOpen] = React.useState(false)

<Button icon="search" onClick={() => setOpen(true)}>Open command palette</Button>
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  items={items}
  label="Example command palette"
/>`}
        >
          <CommandRecipe />
        </Recipe>

        <Recipe
          title="Editor split view"
          description="SplitPane supports pointer and keyboard resizing. The outline, header and code pane are ordinary application content."
          filename="EditorApp.tsx"
          code={`<SplitPane defaultRatio={0.32} minRatio={0.22} maxRatio={0.5} label="Resize outline and editor">
  <ListView items={files} selectedId={selected} onSelect={setSelected} />
  <div className="flex h-full flex-col bg-surface-lowest">
    <AppHeader icon="code" title={selectedFile} />
    <pre className="wui-scroll flex-1 overflow-auto p-2.5 font-mono text-mono-sm">
      {source}
    </pre>
  </div>
</SplitPane>`}
        >
          <EditorRecipe />
        </Recipe>

        <Recipe
          title="Notifications"
          description="Notifications live in the scoped desktop store. The preview pushes real entries; unread state and timestamps update live."
          filename="Notifications.tsx"
          code={`const { store } = useDesktop()
const state = useDesktopState()

<Button
  icon="notifications"
  onClick={() =>
    store.pushNotification({
      appId: "files",
      title: "Upload complete",
      body: "tokens.json finished uploading.",
      icon: "cloud_done",
    })
  }
>
  Send test notification
</Button>

{state.notifications.map((notification) => (
  <NotificationRow key={notification.id} notification={notification} />
))}`}
        >
          <NotificationsRecipe />
        </Recipe>

        <Recipe
          title="Workspace switcher"
          description="Workspace pills, running-window dots and a visible create action. The same store actions power the keyboard path."
          filename="WorkspaceSwitcher.tsx"
          code={`const { store } = useDesktop()
const state = useDesktopState()

<WorkspaceSwitcher />
<Button
  icon="add"
  onClick={() => {
    const id = store.createWorkspace()
    store.switchWorkspace(id)
  }}
>
  New workspace
</Button>`}
        >
          <WorkspaceRecipe />
        </Recipe>
      </div>

      <Callout tone="info" title="Fixtures, not files">
        The file fixtures are static data. Nothing is read from or written to the device. The previews
        run the real components and store; the data is illustrative.
      </Callout>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="widgets">
          <Link to="/docs/components">Browse components</Link>
        </Button>
        <Button asChild variant="ghost" icon="apps">
          <Link to="/playground">Open the playground</Link>
        </Button>
      </div>
    </>
  )
}

/* ------------------------------------------------------------- contributing */

export function ContributingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Contributing"
        description="Read DESIGN.md and AGENTS.md first. Changes are judged against functionality, accessibility, design invariants and test evidence, not visual preference alone."
        badges={<Badge variant="outline">Quality gates</Badge>}
        actions={
          <Button asChild variant="outline" icon="open_in_new">
            <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noreferrer">
              CONTRIBUTING.md
            </a>
          </Button>
        }
      />

      <SectionHeading id="setup" title="Setup" />
      <div className="docs-prose">
        <p>
          Node 22 or newer and pnpm 12 are required. Chromium for Playwright is preinstalled in the
          reference environment; otherwise install it with{" "}
          <code>pnpm exec playwright install chromium</code>.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm install
pnpm dev            # documentation site and playground

pnpm validate       # tokens, design governance, types and unit tests
pnpm test:e2e       # browser, keyboard and accessibility checks
pnpm build          # packages, registry and static docs`}
      />

      <SectionHeading id="gates" title="Mandatory gates" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Gate
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Evidence
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Functionality", "Correct public behavior and a test for non-trivial logic."],
              ["Accessibility", "No critical or serious axe violations; keyboard pass; visible focus."],
              ["Design invariants", "Contrast, geometry, typography and motion rules from DESIGN.md."],
              ["Tokens", "No unauthorized token or baseline changes; generated files untouched."],
              ["Windowing and input", "No regression in pointer, keyboard or session behavior."],
              ["Security", "No credentials, no unexpected network access, no host coupling."],
            ].map(([gate, evidence]) => (
              <tr key={gate} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{gate}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="danger" title="Do not weaken a gate">
        Never delete or skip a failing test, lower a contrast check, widen an off-grid allowance or
        update a visual baseline to hide a regression. Fix the cause or record the blocker in
        STATUS.md and continue with independent work.
      </Callout>

      <SectionHeading id="governance" title="Design governance" />
      <div className="docs-prose">
        <ul>
          <li>DESIGN.md is authoritative. Do not edit it to match an implementation.</li>
          <li>tokens/wui.tokens.json and DESIGN.md must change together and pass parity checks.</li>
          <li>Token, Tailwind mapping and visual baseline changes require lead review.</li>
          <li>Use semantic utilities and existing roles before proposing a new token or variant.</li>
          <li>Prefer composition over a new public variant; document recurring needs first.</li>
        </ul>
      </div>

      <SectionHeading id="checklist" title="Component checklist" />
      <div className="docs-prose">
        <ul>
          <li>Controlled and uncontrolled usage where the platform expects both.</li>
          <li>Visible focus ring, keyboard operation and a visible alternative for every shortcut.</li>
          <li>Accessible name for every icon-only control; decorative icons hidden.</li>
          <li>Reduced-motion and forced-colors behavior.</li>
          <li>No raw colors, arbitrary palette utilities, off-grid spacing or forbidden transitions.</li>
          <li>Docs page with a live example, API table, accessibility notes and limitations.</li>
          <li>Unit or interaction test for non-trivial behavior.</li>
        </ul>
      </div>

      <SectionHeading id="pull-request" title="Pull request expectations" />
      <div className="docs-prose">
        <ul>
          <li>Small, atomic commits with descriptive messages.</li>
          <li>Before/after screenshots for visual or interaction changes, light and dark.</li>
          <li>Desktop and compact-width evidence when layout changes.</li>
          <li>Updated ARCHITECTURE, INTERACTIONS, QUALITY or STATUS when a decision changes.</li>
          <li>No force-push to shared branches and no credentials in commits or bundles.</li>
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="rule">
          <a href={`${REPO_URL}/blob/main/QUALITY.md`} target="_blank" rel="noreferrer">
            QUALITY.md
          </a>
        </Button>
        <Button asChild variant="ghost" icon="menu_book">
          <a href={`${REPO_URL}/blob/main/AGENTS.md`} target="_blank" rel="noreferrer">
            AGENTS.md
          </a>
        </Button>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- changelog */

const completed = [
  {
    title: "Foundation",
    items: [
      "pnpm workspace with wui-core, wui, wui-desktop and the docs application.",
      "Strict TypeScript, Vite, Tailwind v4, Vitest and Playwright foundation.",
      "DTCG token source with generated CSS and TypeScript, exact DESIGN.md parity and 88 contrast checks.",
      "Light and dark themes; Compact, Comfortable and Touch density; Rich, Balanced and Performance effects.",
      "shadcn token bridge plus validate:tokens and validate:design.",
    ],
  },
  {
    title: "Components",
    items: [
      "Controls, selection, feedback, overlays, menus, select and combobox, tabs and command palette.",
      "AppLayout, AppHeader, Toolbar, Sidebar, InspectorPanel and StatusBar.",
      "SplitPane, Breadcrumbs, DataTable, ListView, TreeView, FileGrid, FileBrowser and PropertyGrid.",
      "Settings layout and rows, EmptyState, KeyboardShortcut, SearchResults, TerminalView and ApplicationIcon.",
      "Scoped ThemeProvider, toast provider and the Icon adapter.",
    ],
  },
  {
    title: "Desktop",
    items: [
      "Headless store with windows, workspaces, notifications, focus and stacking.",
      "Move, resize, snap zones, per-workspace column tiling, maximize, fullscreen and modal parenting.",
      "System panel, dock, launcher, control center, notification center, task switcher and context menu.",
      "Session persistence, appearance persistence and token-derived wallpapers.",
      "Multiple isolated desktop instances with scoped theme and keyboard dispatch.",
    ],
  },
  {
    title: "Documentation preview",
    items: [
      "Documentation shell, guide pages, component catalog and interactive playground (under active construction).",
      "Live previews built from the real components rather than screenshots.",
      "Design governance, interaction, quality and status documents.",
    ],
  },
]

const unreleased = [
  "Visible snap-layout menu and shared-edge splitters between snapped windows.",
  "Dock hover previews and a workspace overview with animated transitions.",
  "Focus restoration policy across workspace switches.",
  "Virtualized ListView and DataTable for 10k+ rows.",
  "Keyboard alternative for drag-and-drop files.",
  "Controller and D-pad spatial navigation; RTL audit and logical-property cleanup.",
  "Clean-consumer registry installation and npm publication after namespace and licence verification.",
  "Hardware-accelerated performance baselines on a documented reference machine.",
  "Committed reference hardware and performance baselines; full visual-regression matrix in CI.",
]

export function ChangelogPage() {
  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Changelog"
        description="A factual record of what exists. Version 0.1.0 is a pre-release; no package has been published to npm and no Pages deployment is live."
        badges={
          <>
            <Badge variant="outline">0.1.0</Badge>
            <Badge variant="warning" dot>
              Pre-release
            </Badge>
            <Badge variant="neutral">2026-11</Badge>
          </>
        }
      />

      <SectionHeading id="release" title="0.1.0 — 2026-11" description="Pre-release foundation." />
      <div className="flex flex-col gap-3">
        {completed.map((group) => (
          <section
            key={group.title}
            className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4"
          >
            <div className="flex items-center gap-2 pb-2">
              <Badge variant="primary" dot>
                0.1.0
              </Badge>
              <h3 className="text-title-lg text-on-surface">{group.title}</h3>
            </div>
            <ul className="flex flex-col gap-1.5">
              {group.items.map((item) => (
                <li key={item} className="flex gap-2 text-body-sm text-on-surface-variant">
                  <Icon name="check_circle" size={16} className="mt-0.5 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Callout tone="warning" title="What 0.1.0 does not include">
        <p>
          The documentation site is under construction, the Playwright and axe suite is still being
          completed, and canonical screenshots have not been captured. The reference screens named in
          DESIGN.md were never present in the repository; replacement references are generated by WUI
          itself. npm publication and GitHub Pages remain owner-gated.
        </p>
      </Callout>

      <SectionHeading id="unreleased" title="Unreleased" description="Directional work from ROADMAP.md. No date is promised." />
      <div className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
        <ul className="flex flex-col gap-2">
          {unreleased.map((item) => (
            <li key={item} className="flex gap-2 text-body-sm text-on-surface-variant">
              <Icon name="schedule" size={16} className="mt-0.5 shrink-0 text-warning" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="fact_check">
          <a href={`${REPO_URL}/blob/main/STATUS.md`} target="_blank" rel="noreferrer">
            Current status
          </a>
        </Button>
        <Button asChild variant="ghost" icon="route">
          <a href={`${REPO_URL}/blob/main/ROADMAP.md`} target="_blank" rel="noreferrer">
            Roadmap
          </a>
        </Button>
      </div>
    </>
  )
}
