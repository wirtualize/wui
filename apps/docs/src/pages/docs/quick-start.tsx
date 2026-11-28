import * as React from "react"
import { Link } from "react-router-dom"
import {
  Badge,
  Button,
  Field,
  Icon,
  Input,
  ListView,
  Switch,
  ThemeProvider,
  useWuiTheme,
  type ListItem,
} from "@wirtualize/wui"
import { Callout, CodeBlock, PageHeader, SectionHeading } from "../../components/page"

const previewItems: ListItem[] = [
  { id: "design", title: "Design", subtitle: "Folder", icon: "folder", meta: "12 items" },
  { id: "tokens", title: "tokens.json", subtitle: "JSON", icon: "data_object", meta: "8 KB" },
  { id: "window", title: "window.tsx", subtitle: "TypeScript", icon: "code", meta: "24 KB" },
  { id: "notes", title: "release-notes.md", subtitle: "Markdown", icon: "description", meta: "3 KB" },
]

function FirstComponentPreview() {
  const { resolvedTheme, effects } = useWuiTheme()
  const [dense, setDense] = React.useState(false)
  const [selected, setSelected] = React.useState("design")

  return (
    <div className="my-4 overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest">
      <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 bg-surface-container/40 px-3">
        <Icon name="widgets" size={14} className="text-on-surface-variant" />
        <span className="font-mono text-[11px] text-on-surface-variant">live preview</span>
        <Badge variant="success" dot size="sm" className="ml-auto">
          Real components
        </Badge>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Field label="Project name" htmlFor="quick-start-name" description="Visible to everyone in the workspace.">
            <Input id="quick-start-name" defaultValue="Project Atlas" />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button icon="add">New folder</Button>
            <Button variant="outline" icon="upload_file">
              Upload
            </Button>
            <Button variant="ghost" icon="more_horiz" aria-label="More actions" />
          </div>
          <label className="flex items-center justify-between gap-3 rounded-[var(--wui-radius-default)] border border-outline-variant/50 px-3 py-2">
            <span>
              <span className="block text-body text-on-surface">Compact rows</span>
              <span className="block text-body-sm text-on-surface-variant">
                Density is a token change, not a second component.
              </span>
            </span>
            <Switch checked={dense} onCheckedChange={setDense} aria-label="Compact rows" />
          </label>
        </div>
        <ThemeProvider
          theme={resolvedTheme}
          effects={effects}
          density={dense ? "compact" : "comfortable"}
          className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-low"
        >
          <p className="border-b border-outline-variant/50 px-2.5 py-1.5 text-label font-medium text-on-surface-variant">
            Project files
          </p>
          <ListView
            items={previewItems}
            selectedId={selected}
            onSelect={setSelected}
            label="Project files"
            className="p-1"
          />
        </ThemeProvider>
      </div>
    </div>
  )
}

export function QuickStartPage() {
  return (
    <>
      <PageHeader
        eyebrow="Start"
        title="Quick start"
        description="A scoped theme, a first component and a small desktop application. Every snippet assumes the workspace packages are available as described in Installation."
        badges={
          <>
            <Badge variant="outline">React 19</Badge>
            <Badge variant="neutral">TypeScript</Badge>
          </>
        }
      />

      <SectionHeading id="install" title="1. Install and load the styles" />
      <div className="docs-prose">
        <p>
          The packages are pre-release and unpublished. In this repository, depend on them with{" "}
          <code>workspace:*</code>. Once a release exists, the same imports work from npm. Import the
          stylesheet exactly once at the application entry point.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm add @wirtualize/wui @wirtualize/wui-core
pnpm add @wirtualize/wui-desktop   # optional`}
      />
      <CodeBlock
        filename="src/main.tsx"
        language="tsx"
        code={`import React from "react"
import ReactDOM from "react-dom/client"
import "@wirtualize/wui/styles.css"
import { App } from "./App"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`}
      />

      <SectionHeading id="theme" title="2. Scope a theme" />
      <div className="docs-prose">
        <p>
          <code>ThemeProvider</code> sets theme, density, effects and contrast attributes on a wrapper
          element. It does not touch the document unless you ask it to, so several independently
          themed regions can coexist. Use <code>applyToDocument</code> only for a single full-page
          application whose portals must inherit the same theme.
        </p>
      </div>
      <CodeBlock
        filename="src/App.tsx"
        language="tsx"
        code={`import { ThemeProvider } from "@wirtualize/wui"

export function App() {
  return (
    <ThemeProvider theme="system" density="comfortable" effects="rich">
      <main className="min-h-dvh bg-background text-on-surface">
        {/* application */}
      </main>
    </ThemeProvider>
  )
}`}
      />
      <Callout tone="info" title="Theme values">
        <code>theme</code> accepts <code>light</code>, <code>dark</code> or <code>system</code>.{" "}
        <code>density</code> accepts <code>compact</code>, <code>comfortable</code> or{" "}
        <code>touch</code>. <code>effects</code> accepts <code>rich</code>, <code>balanced</code> or{" "}
        <code>performance</code>. <code>contrast</code> accepts <code>normal</code> or{" "}
        <code>high</code>.
      </Callout>

      <SectionHeading id="component" title="3. Use a component" />
      <div className="docs-prose">
        <p>
          Controls are ordinary React components with controlled and uncontrolled APIs where the
          platform expects both. Use semantic utilities such as <code>bg-surface-container</code> and{" "}
          <code>text-on-surface</code> for your own layout; do not introduce component-specific
          colors.
        </p>
      </div>
      <CodeBlock
        filename="src/Preferences.tsx"
        language="tsx"
        code={`import * as React from "react"
import { Badge, Button, Field, Input, Switch } from "@wirtualize/wui"

export function Preferences() {
  const [compact, setCompact] = React.useState(false)

  return (
    <section className="flex max-w-md flex-col gap-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <header className="flex items-center gap-2">
        <h2 className="text-headline-md text-on-surface">Workspace preferences</h2>
        <Badge variant="success" dot className="ml-auto">Synced</Badge>
      </header>

      <Field
        label="Workspace name"
        htmlFor="workspace-name"
        description="Shown in the titlebar and launcher."
      >
        <Input id="workspace-name" defaultValue="Project Atlas" />
      </Field>

      <label className="flex items-center justify-between gap-3">
        <span className="text-body text-on-surface">Compact rows</span>
        <Switch
          checked={compact}
          onCheckedChange={setCompact}
          aria-label="Compact rows"
        />
      </label>

      <div className="flex gap-2">
        <Button icon="save">Save changes</Button>
        <Button variant="ghost">Cancel</Button>
      </div>
    </section>
  )
}`}
      />
      <FirstComponentPreview />

      <SectionHeading
        id="desktop"
        title="4. Render a desktop with a tiny Files app"
        description="The desktop layer is optional. It provides the shell, window manager and app registry; the application content is ordinary React."
      />
      <div className="docs-prose">
        <p>
          A desktop application is a component that receives a <code>windowId</code>. The registry
          supplies its name, icon, default size and whether it is a singleton. The parent of{" "}
          <code>Desktop</code> must have a real height, because the workspace canvas is measured for
          snapping and tiling.
        </p>
      </div>
      <CodeBlock
        filename="src/Workspace.tsx"
        language="tsx"
        code={`import * as React from "react"
import {
  AppHeader,
  AppLayout,
  ListView,
  StatusBar,
  type ListItem,
} from "@wirtualize/wui"
import { Desktop, type DesktopApp } from "@wirtualize/wui-desktop"
import "@wirtualize/wui-desktop/styles.css"

const files: ListItem[] = [
  { id: "design", title: "Design", subtitle: "Folder", icon: "folder", meta: "12 items" },
  { id: "tokens", title: "tokens.json", subtitle: "JSON", icon: "data_object", meta: "8 KB" },
  { id: "window", title: "window.tsx", subtitle: "TypeScript", icon: "code", meta: "24 KB" },
]

function FilesApp({ windowId }: { windowId: string }) {
  const [selected, setSelected] = React.useState("design")

  return (
    <AppLayout
      data-window-id={windowId}
      header={<AppHeader icon="folder" title="Files" subtitle="Project Atlas" />}
      statusBar={<StatusBar trailing={<span className="tabular">{files.length} items</span>} />}
    >
      <ListView
        items={files}
        selectedId={selected}
        onSelect={setSelected}
        label="Project files"
        className="p-2"
      />
    </AppLayout>
  )
}

const apps: DesktopApp[] = [
  {
    id: "files",
    name: "Files",
    icon: "folder",
    tone: "tertiary",
    defaultSize: { width: 620, height: 400 },
    component: FilesApp,
  },
]

export function Workspace() {
  return (
    <div className="h-dvh">
      <Desktop
        apps={apps}
        initialWindows={[
          {
            appId: "files",
            title: "Files — Project Atlas",
            icon: "folder",
            geometry: { x: 64, y: 40, width: 620, height: 400 },
          },
        ]}
        workspaceCount={3}
        defaultAppearance={{ theme: "dark", wallpaper: "aurora" }}
        persistence={{ key: "atlas-desktop" }}
      />
    </div>
  )
}`}
      />
      <Callout tone="info" title="What the desktop adds">
        <p>
          Window focus and stacking, move and resize, snap zones, per-workspace tiling, a system panel,
          dock, application launcher, task switcher, notifications and debounced session restore. It
          does not read files, launch processes or own operating-system permissions. The Files app
          above renders the data you give it.
        </p>
      </Callout>

      <SectionHeading id="keyboard" title="5. Keep a keyboard and a visible path" />
      <div className="docs-prose">
        <p>
          Browsers can intercept keyboard chords before the page sees them. WUI treats shortcuts as
          preferences: the desktop launcher also has a dock button and a panel search button, windows
          have visible controls, and workspace pills switch without a keyboard. Inputs, textareas,
          selects and contenteditable surfaces are protected from unmodified desktop keys.
        </p>
        <p>
          If you embed a desktop inside a larger page, pass <code>{"enableShortcuts={false}"}</code>{" "}
          so the host keeps control of keyboard dispatch. If you keep shortcuts enabled, check them on
          each target browser. See <Link to="/docs/keyboard">Keyboard shortcuts</Link> and{" "}
          <Link to="/docs/accessibility">Accessibility</Link>.
        </p>
      </div>
      <CodeBlock
        filename="Embedded desktop"
        language="tsx"
        code={`<Desktop
  apps={apps}
  enableShortcuts={false}
  showContextMenu={false}
  showLauncher={false}
/>`}
      />

      <SectionHeading id="next" title="Next steps" />
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          {
            to: "/docs/tokens",
            icon: "data_object" as const,
            title: "Design tokens",
            body: "Understand the DTCG source, generated variables and the shadcn bridge.",
          },
          {
            to: "/docs/application-layouts",
            icon: "dashboard" as const,
            title: "Application layouts",
            body: "Build Files, Settings and Editor interiors with container queries.",
          },
          {
            to: "/docs/window-management",
            icon: "window" as const,
            title: "Window management",
            body: "States, geometry, snapping, tiling and modal windows.",
          },
          {
            to: "/docs/examples",
            icon: "auto_awesome" as const,
            title: "Examples",
            body: "Six realistic compositions assembled from the real components.",
          },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="wui-focus flex items-start gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-3.5 hover:border-primary/40"
          >
            <Icon name={link.icon} size={18} className="mt-0.5 text-primary" />
            <span>
              <span className="block text-title text-on-surface">{link.title}</span>
              <span className="block text-body-sm text-on-surface-variant">{link.body}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}
