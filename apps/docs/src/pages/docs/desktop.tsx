import * as React from "react"
import { Link } from "react-router-dom"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  Icon,
  InspectorPanel,
  InspectorSection,
  ListView,
  NavigationList,
  Sidebar,
  SidebarSection,
  StatusBar,
  useWuiTheme,
  type ListItem,
  type NavigationItem,
} from "@wirtualize/wui"
import {
  DesktopProvider,
  WorkspaceSwitcher,
  useDesktop,
  useDesktopState,
} from "@wirtualize/wui-desktop"
import {
  Callout,
  CodeBlock,
  PageHeader,
  PropTable,
  SectionHeading,
  StatusBadge,
} from "../../components/page"

/* ------------------------------------------------------- desktop primitives */

const providerProps = [
  {
    name: "apps",
    type: "DesktopApp[]",
    default: "[]",
    description: "Application registry. Each entry supplies the component rendered inside a window.",
  },
  {
    name: "initialWindows",
    type: "WindowSpec[]",
    default: "[]",
    description: "Windows opened on first mount when no restored session exists.",
  },
  {
    name: "workspaceCount",
    type: "number",
    default: "4",
    description: "Initial number of workspaces. Workspaces can be created at runtime.",
  },
  {
    name: "appearance",
    type: "Partial<DesktopAppearance>",
    default: "—",
    description: "Controlled appearance values. Merged into the provider state when provided.",
  },
  {
    name: "defaultAppearance",
    type: "Partial<DesktopAppearance>",
    default: "—",
    description: "Initial theme, density, effects, contrast and wallpaper.",
  },
  {
    name: "persistence",
    type: "{ key: string; storage?: StorageAdapter }",
    default: "—",
    description: "Namespaced session and appearance persistence. Use a unique key per desktop.",
  },
  {
    name: "keymap",
    type: "KeymapDefinition",
    default: "DEFAULT_KEYMAP",
    description: "Overrides merged over the default desktop keymap.",
  },
  {
    name: "enableShortcuts",
    type: "boolean",
    default: "true",
    description: "Set false when the host owns keyboard dispatch.",
  },
  {
    name: "onShortcut",
    type: "(action, event) => boolean | void",
    default: "—",
    description: "Intercept a handled action before the default desktop behavior runs.",
  },
]

const appProps = [
  {
    name: "id",
    type: "string",
    required: true,
    description: "Stable identifier used by openApp and window specs.",
  },
  {
    name: "name",
    type: "string",
    required: true,
    description: "Title and launcher label. Proper application names use title case.",
  },
  {
    name: "icon",
    type: "IconName",
    required: true,
    description: "Icon name or adapter key used in the dock, panel and window header.",
  },
  {
    name: "component",
    type: "React.ComponentType<{ windowId: string }>",
    required: true,
    description: "Application content. It is ordinary React and receives its window id.",
  },
  {
    name: "defaultSize",
    type: "{ width: number; height: number }",
    default: "880 × 560",
    description: "Initial free geometry for new windows.",
  },
  {
    name: "singleton",
    type: "boolean",
    default: "false",
    description: "Reuse and focus an existing window instead of opening another.",
  },
  {
    name: "tone",
    type: "neutral | primary | secondary | tertiary | success | warning | error",
    default: "primary",
    description: "Application icon tone.",
  },
]

export function DesktopPrimitivesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Desktop"
        title="Desktop primitives"
        description="The desktop layer is optional. It adds an isolated store, a window manager, a system panel, a dock, a launcher and workspaces on top of the component library."
        badges={
          <>
            <StatusBadge status="stable" />
            <Badge variant="neutral">Optional layer</Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" iconRight="arrow_forward">
            <Link to="/docs/window-management">Window management</Link>
          </Button>
        }
      />

      <div className="docs-prose">
        <p>
          Applications that only need controls, layouts or data views should not import this layer.
          Importing <code>@wirtualize/wui-desktop</code> is an explicit choice to run a browser-side
          desktop. It never talks to a host operating system, never launches a process and never reads
          the filesystem.
        </p>
      </div>

      <SectionHeading id="entry" title="Two entry points" />
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          {
            title: "DesktopProvider",
            body: "Owns the store, app registry, appearance, persistence and scoped keyboard dispatch. Use it when you build custom chrome around windows.",
          },
          {
            title: "Desktop",
            body: "Renders the complete surface: wallpaper, measured workspace canvas, windows, panel, dock, launcher, task switcher and context menu.",
          },
        ].map((entry) => (
          <div
            key={entry.title}
            className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4"
          >
            <h3 className="text-title-lg text-on-surface">{entry.title}</h3>
            <p className="mt-1 text-body text-on-surface-variant">{entry.body}</p>
          </div>
        ))}
      </div>
      <CodeBlock
        filename="Minimal desktop"
        language="tsx"
        code={`import { Desktop, type DesktopApp } from "@wirtualize/wui-desktop"
import "@wirtualize/wui-desktop/styles.css"

function Notes() {
  return <div className="p-4 text-body">Any React content belongs here.</div>
}

const apps: DesktopApp[] = [
  { id: "notes", name: "Notes", icon: "edit_note", component: Notes },
]

export function Workspace() {
  return (
    <div className="h-dvh">
      <Desktop
        apps={apps}
        initialWindows={[{ appId: "notes", title: "Notes", icon: "edit_note" }]}
        workspaceCount={3}
        persistence={{ key: "notes-desktop" }}
        defaultAppearance={{ theme: "system", wallpaper: "aurora" }}
      />
    </div>
  )
}`}
      />
      <Callout tone="warning" title="Give the desktop a height">
        <code>Desktop</code> fills its parent and measures a workspace canvas with a{" "}
        <code>ResizeObserver</code>. A parent without a resolved height produces a zero-height canvas
        and snapping cannot work. Use <code>h-dvh</code> for a full-page desktop or an explicit height
        for an embedded demo.
      </Callout>

      <SectionHeading id="props" title="Provider props" />
      <PropTable props={providerProps} caption="DesktopProvider and Desktop props" />

      <SectionHeading id="registry" title="Application registry" />
      <div className="docs-prose">
        <p>
          The registry is data. A window stores the <code>appId</code>; the shell looks up the app and
          renders its component with the window id. Missing apps render an empty-window message rather
          than crashing.
        </p>
      </div>
      <PropTable props={appProps} caption="DesktopApp fields" />

      <SectionHeading id="scoped" title="Scoped theme, persistence and shortcuts" />
      <div className="docs-prose">
        <p>
          <code>DesktopProvider</code> wraps its subtree in a <code>ThemeProvider</code> using the
          provider's appearance values. It does not apply those values to the document. Session and
          appearance keys are prefixed with the persistence key and storage adapter, so two desktops on
          one page do not share state.
        </p>
      </div>
      <CodeBlock
        filename="Two desktops, one page"
        language="tsx"
        code={`<div className="grid gap-4 lg:grid-cols-2">
  <div className="h-[520px]">
    <Desktop
      apps={personalApps}
      persistence={{ key: "personal" }}
      defaultAppearance={{ theme: "light", wallpaper: "meadow" }}
    />
  </div>
  <div className="h-[520px]">
    <Desktop
      apps={workApps}
      persistence={{ key: "work" }}
      defaultAppearance={{ theme: "dark", wallpaper: "graphite" }}
    />
  </div>
</div>`}
      />
      <div className="docs-prose">
        <p>
          Shortcuts are scoped the same way. The desktop attaches a document listener while mounted,
          checks that the event target is inside its own root, and then dispatches. Pass{" "}
          <code>{"enableShortcuts={false}"}</code> when a host owns the keymap, and call{" "}
          <code>handleDesktopShortcut</code> yourself if you want the default behavior without the
          listener.
        </p>
      </div>

      <SectionHeading id="host" title="Host-owned surfaces" />
      <div className="docs-prose">
        <p>
          WUI renders the browser interface. The host owns everything behind it: virtual machines,
          remote desktops, Wayland surfaces, files, authentication and permissions. Arbitrary React
          content can live inside a window. A host can also render a guest surface inside the desktop
          canvas as a child of <code>Desktop</code>; WUI does not need to know what the guest is.
        </p>
      </div>
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                WUI owns
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                The host owns
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Window geometry, focus, stacking and persistence", "Processes, virtual machines and remote sessions"],
              ["Panel, dock, launcher and workspace UI", "System menus, network, audio and power"],
              ["In-browser notifications and toasts", "OS notifications and permission prompts"],
              ["File browser presentation", "Filesystem access, uploads and storage mounts"],
              ["Keyboard dispatch inside the desktop root", "Browser capture opt-in and reserved shortcuts"],
            ].map(([wui, host]) => (
              <tr key={wui} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top text-body-sm text-on-surface">{wui}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{host}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="window">
          <Link to="/docs/window-management">Window states and gestures</Link>
        </Button>
        <Button asChild variant="ghost" icon="space_dashboard">
          <Link to="/docs/workspaces">Workspaces and restore</Link>
        </Button>
      </div>
    </>
  )
}

/* -------------------------------------------------------- window management */

const windowStates = [
  ["Normal", "Free floating geometry inside the workspace canvas. Draggable and resizable from every edge."],
  ["Minimized", "Remains mounted but hidden to preserve application state. Restores from the dock or store."],
  ["Maximized", "Fills the workspace safe area with zero outer radius. Restore geometry is retained."],
  ["Snapped", "Docked to a half, third, two-thirds or quadrant zone with the 8px window gap."],
  ["Tiled", "Arranged by the per-workspace column tiler with uniform gaps and a 12px radius."],
  ["Fullscreen", "Covers the owning desktop canvas. Browser fullscreen is a separate host capability."],
  ["Modal", "Carries parentWindowId, dims the workspace with a scrim and sets aria-modal."],
]

const snapZones = [
  ["top-left", "Top left"],
  ["top-half", "Top half"],
  ["top-right", "Top right"],
  ["left-third", "Left third"],
  ["maximize", "Maximize"],
  ["right-third", "Right third"],
  ["left-half", "Left half"],
  ["bottom-half", "Bottom half"],
  ["right-half", "Right half"],
  ["left-two-thirds", "Left two-thirds"],
  ["bottom-left", "Bottom left"],
  ["right-two-thirds", "Right two-thirds"],
  ["bottom-right", "Bottom right"],
]

function SnapZoneDemo() {
  const [zone, setZone] = React.useState("left-half")
  return (
    <div className="my-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="grid grid-cols-3 gap-1" role="group" aria-label="Snap zones">
        {snapZones.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={zone === id}
            onClick={() => id && setZone(id)}
            className={`wui-focus flex min-h-12 items-center justify-center rounded-[var(--wui-radius-sm)] border px-2 text-center text-body-sm transition-colors duration-100 ${
              zone === id
                ? "border-primary bg-primary-container text-on-primary-container"
                : "border-outline-variant/60 bg-surface-container/40 text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="pt-3 text-body-sm text-on-surface-variant">
        Selected zone: <code className="font-mono text-on-surface">{zone}</code>. The commit preview and
        the final geometry use the same function.
      </p>
    </div>
  )
}

export function WindowManagementPage() {
  return (
    <>
      <PageHeader
        eyebrow="Desktop"
        title="Window management"
        description="A headless window model with focus, stacking, move, resize, snap, tiling, fullscreen and modal parenting. Pointer work is frame-coalesced and committed once."
        badges={
          <>
            <StatusBadge status="stable" />
            <Badge variant="neutral">320 × 200 minimum</Badge>
          </>
        }
      />

      <SectionHeading id="states" title="Window states" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                State
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Behavior
              </th>
            </tr>
          </thead>
          <tbody>
            {windowStates.map(([state, behavior]) => (
              <tr key={state} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{state}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="info" title="Modal is a relationship, not a mode">
        A modal window is a normal window with a <code>parentWindowId</code>. The window manager renders
        a scrim over the workspace, stacks the modal above its parent and announces it with{" "}
        <code>aria-modal</code>. Closing the parent closes its descendant modals.
      </Callout>

      <SectionHeading id="geometry" title="Geometry" />
      <div className="docs-prose">
        <p>
          A window stores <code>x</code>, <code>y</code>, <code>width</code> and <code>height</code> in
          canvas coordinates, plus a <code>restoreGeometry</code> when it enters a constrained mode.
          Dragging a constrained window restores its free geometry under the pointer before moving.
          Resize honors a 320 × 200 minimum and the canvas bounds.
        </p>
      </div>
      <CodeBlock
        filename="Store actions"
        language="ts"
        code={`const id = store.openWindow({
  appId: "editor",
  title: "Editor — tokens.ts",
  icon: "code",
  geometry: { x: 96, y: 64, width: 760, height: 520 },
})

store.focusWindow(id)
store.snapWindow(id, "right-half")
store.toggleMaximize(id)
store.setFullscreen(id, true)
store.minimizeWindow(id)
store.restoreWindow(id)
store.closeWindow(id)`}
      />

      <SectionHeading id="gestures" title="Direct manipulation" />
      <div className="docs-prose">
        <ul>
          <li>Pointer capture starts on the window header or a resize edge.</li>
          <li>Geometry updates are coalesced to animation frames; React state updates at most once per frame.</li>
          <li>The store commits once on pointer-up, never on every pointer event.</li>
          <li>Windows are positioned with <code>translate3d</code>. Dragging attaches no CSS transition to the window.</li>
          <li>A snap preview appears while the pointer is near an edge or corner, using the same geometry function as the commit.</li>
        </ul>
      </div>
      <CodeBlock
        filename="Gesture outline"
        language="ts"
        code={`onPointerDown: capture pointer, record start geometry
onPointerMove:  compute next rect, request one animation frame
onAnimationFrame: update local gesture state
onPointerUp:    store.snapWindow(id, zone) or store.resizeWindow(id, rect)
                release capture, clear cursor and selection lock`}
      />

      <SectionHeading id="snapping" title="Snapping and tiling" />
      <div className="docs-prose">
        <p>
          Snapping covers halves, thirds, two-thirds, quadrants, top and bottom halves and maximize.
          Every zone keeps an 8px gap from the workspace edge and between shared edges. Tiling is
          per-workspace: equal columns, the same gap and a 12px window radius. Disabling tiling restores
          each window's free geometry.
        </p>
      </div>
      <SnapZoneDemo />

      <SectionHeading id="accessibility" title="Accessibility" />
      <div className="docs-prose">
        <ul>
          <li>Windows are <code>role="dialog"</code> with an accessible name from the title.</li>
          <li>Window controls are real buttons with labels; header double-click maximizes.</li>
          <li>Ordinary windows do not globally trap focus, preserving cross-window workflows.</li>
          <li>Modal windows isolate the workspace and restore focus through Radix conventions.</li>
          <li>Snap, maximize and fullscreen have keyboard bindings. Resize is pointer-only today.</li>
        </ul>
      </div>

      <SectionHeading id="limits" title="Limitations" />
      <div className="docs-prose">
        <ul>
          <li>A visible snap-layout menu is planned; the keyboard bindings exist today.</li>
          <li>Shared-edge splitters between snapped windows are planned.</li>
          <li>Dock hover previews and an animated workspace overview are planned.</li>
          <li>Focus restoration policy across workspace switches is still being refined.</li>
          <li>Keyboard edge resize is not implemented.</li>
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="space_dashboard">
          <Link to="/docs/workspaces">Workspaces</Link>
        </Button>
        <Button asChild variant="ghost" icon="keyboard">
          <Link to="/docs/keyboard">Shortcuts</Link>
        </Button>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- workspaces */

function WorkspaceDemoInner() {
  const { store } = useDesktop()
  const state = useDesktopState()
  const active = state.workspaces.find((workspace) => workspace.id === state.activeWorkspaceId)
  const windowCount = state.windows.filter((window) => window.workspaceId === active?.id).length

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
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
          Create workspace
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon="window"
          onClick={() => {
            store.openWindow({
              appId: "demo",
              title: "Demo window",
              workspaceId: state.activeWorkspaceId,
            })
          }}
        >
          Open test window
        </Button>
      </div>
      <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-1.5 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3 text-body-sm">
        <dt className="text-on-surface-variant">Active workspace</dt>
        <dd className="text-on-surface tabular">{active?.name ?? "—"}</dd>
        <dt className="text-on-surface-variant">Windows here</dt>
        <dd className="text-on-surface tabular">{windowCount}</dd>
        <dt className="text-on-surface-variant">Tiling</dt>
        <dd className="text-on-surface">{active?.tiling ? "enabled" : "disabled"}</dd>
        <dt className="text-on-surface-variant">Workspaces</dt>
        <dd className="text-on-surface tabular">{state.workspaces.length}</dd>
      </dl>
      <Button
        size="sm"
        variant="outline"
        icon="grid_view"
        disabled={!active}
        onClick={() => {
          if (active) store.setTiling(active.id, !active.tiling)
        }}
      >
        Toggle tiling for this workspace
      </Button>
      <p className="text-body-sm text-on-surface-variant">
        This preview drives the real store without rendering windows. Counts and tiling state update
        live.
      </p>
    </div>
  )
}

function WorkspaceDemo() {
  const { resolvedTheme, density, effects } = useWuiTheme()
  return (
    <div className="my-4 overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container/30">
      <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 bg-surface-container/60 px-3">
        <Icon name="space_dashboard" size={14} className="text-on-surface-variant" />
        <span className="font-mono text-[11px] text-on-surface-variant">workspace store</span>
        <Badge variant="outline" size="sm" className="ml-auto">
          Live
        </Badge>
      </div>
      <DesktopProvider
        workspaceCount={4}
        enableShortcuts={false}
        defaultAppearance={{ theme: resolvedTheme, density, effects }}
      >
        <WorkspaceDemoInner />
      </DesktopProvider>
    </div>
  )
}

export function WorkspacesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Desktop"
        title="Workspaces"
        description="Workspaces are ordered, named sets of windows inside one desktop. Each can opt into automatic tiling, and the whole session can be restored."
        badges={
          <>
            <StatusBadge status="stable" />
            <Badge variant="neutral">Instance-local</Badge>
          </>
        }
      />

      <SectionHeading id="model" title="Model" />
      <div className="docs-prose">
        <p>
          A workspace has an <code>id</code>, a <code>name</code> and a <code>tiling</code> flag. Windows
          carry a <code>workspaceId</code>; the desktop carries <code>activeWorkspaceId</code>. Switching
          a workspace focuses the topmost window in the target workspace, or leaves focus empty when
          there is none. Minimized windows stay attached to their workspace.
        </p>
      </div>
      <WorkspaceDemo />

      <SectionHeading id="switch" title="Switching" />
      <div className="docs-prose">
        <p>
          The panel exposes numeric workspace pills with running-window dots and a visible create action.
          Keyboard bindings <code>Alt+1</code> through <code>Alt+9</code> map to the first nine
          workspaces. Both paths call the same store action.
        </p>
      </div>
      <CodeBlock
        filename="Switch and create"
        language="ts"
        code={`const { store } = useDesktop()

const second = store.getState().workspaces[1]
if (second) store.switchWorkspace(second.id)

const research = store.createWorkspace("Research")
store.switchWorkspace(research)

store.moveToWorkspace(windowId, research)`}
      />

      <SectionHeading id="tiling" title="Tiling per workspace" />
      <div className="docs-prose">
        <p>
          Enabling tiling captures each window's current free geometry as its restore geometry, then
          arranges all non-minimized windows in equal columns. Disabling tiling restores the captured
          geometry. Tiling is independent per workspace, so a communication workspace can stay floating
          while an editor workspace tiles.
        </p>
      </div>
      <CodeBlock
        filename="Toggle tiling"
        language="ts"
        code={`store.setTiling(workspaceId, true)
// ... open or close windows; the tiler recomputes columns

store.setTiling(workspaceId, false)
// every tiled window returns to its restoreGeometry`}
      />

      <SectionHeading id="persistence" title="Session restore" />
      <div className="docs-prose">
        <p>
          When a persistence key is supplied, desktop state is serialized after a 700ms debounce.
          Windows, workspaces, focus, stacking and notifications are stored. Launcher state is ephemeral.
          Restore is tolerant: malformed windows are dropped with warnings, an unknown active workspace
          falls back to the first workspace, and the shell does not crash on a bad session.
        </p>
      </div>
      <CodeBlock
        filename="Namespaced persistence"
        language="tsx"
        code={`<Desktop
  apps={apps}
  persistence={{ key: "atlas-workspace" }}
  workspaceCount={4}
/>`}
      />
      <div className="docs-prose">
        <p>
          Supply a custom <code>StorageAdapter</code> for memory-only sessions, tests or a server-backed
          store. The adapter is synchronous and best-effort; quota and privacy-mode failures must not
          break the desktop.
        </p>
      </div>
      <CodeBlock
        filename="Custom adapter"
        language="ts"
        code={`import { createMemoryStorage } from "@wirtualize/wui-core"

<Desktop
  apps={apps}
  persistence={{ key: "ephemeral", storage: createMemoryStorage() }}
/>`}
      />

      <SectionHeading id="multiple" title="Multiple desktops" />
      <div className="docs-prose">
        <p>
          Workspaces belong to one desktop instance. Two desktops on the same page have separate
          workspace lists, focus and persistence. Use distinct persistence keys and do not assume a
          shared active workspace.
        </p>
      </div>

      <SectionHeading id="alternatives" title="Keyboard and visible alternatives" />
      <div className="docs-prose">
        <ul>
          <li>Workspace pills are buttons with labels that include running-window counts.</li>
          <li>The create-workspace action is visible in the panel and the launcher.</li>
          <li>Switching does not require a keyboard; the pills are the primary pointer path.</li>
          <li>Removing a workspace is available in the store API but has no canonical visible control yet.</li>
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="window">
          <Link to="/docs/window-management">Window management</Link>
        </Button>
        <Button asChild variant="ghost" icon="desktop_windows">
          <Link to="/docs/desktop">Desktop primitives</Link>
        </Button>
      </div>
    </>
  )
}

/* ------------------------------------------------------- application layouts */

const navItems: NavigationItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "projects", label: "Projects", icon: "work" },
  { id: "images", label: "Images", icon: "photo_library" },
  { id: "downloads", label: "Downloads", icon: "download" },
]

const layoutFiles: ListItem[] = [
  { id: "design", title: "Design", subtitle: "Folder", icon: "folder", meta: "12" },
  { id: "engineering", title: "Engineering", subtitle: "Folder", icon: "folder", meta: "8" },
  { id: "tokens", title: "tokens.json", subtitle: "JSON", icon: "data_object", meta: "8 KB" },
]

const layoutWidths = { compact: 420, medium: 700, expanded: 940 } as const

function LayoutDemo() {
  const [mode, setMode] = React.useState<keyof typeof layoutWidths>("expanded")
  const width = layoutWidths[mode]

  return (
    <div className="my-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-1" role="group" aria-label="Preview width">
          {(Object.keys(layoutWidths) as (keyof typeof layoutWidths)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
              className={`wui-focus h-8 rounded-[var(--wui-radius-sm)] px-2.5 text-label capitalize transition-colors duration-100 ${
                mode === key
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-on-surface-variant tabular">{width}px container</span>
      </div>
      <div className="overflow-x-auto">
        <div
          className="mx-auto h-80 overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60"
          style={{ width }}
        >
          <AppLayout
            header={
              <AppHeader
                icon="folder"
                title="Files"
                subtitle={`${width}px`}
                actions={
                  <Badge variant="outline" size="sm">
                    Live
                  </Badge>
                }
              />
            }
            sidebar={
              <Sidebar>
                <SidebarSection label="Locations">
                  <NavigationList items={navItems} value="home" label="File locations" />
                </SidebarSection>
              </Sidebar>
            }
            inspector={
              <InspectorPanel>
                <InspectorSection title="Inspector">
                  <p className="text-body-sm text-on-surface-variant">
                    Visible at 900px and above. Below that, the host decides whether to offer a sheet or
                    a drawer.
                  </p>
                </InspectorSection>
              </InspectorPanel>
            }
            statusBar={
              <StatusBar trailing={<span className="tabular">{width}px</span>}>
                Container query, not viewport width
              </StatusBar>
            }
          >
            <ListView items={layoutFiles} selectedId="design" label="Files" className="p-2" />
          </AppLayout>
        </div>
      </div>
      <p className="pt-3 text-body-sm text-on-surface-variant">
        Resize the preview. The sidebar hides below 520px; the inspector appears at 900px.
      </p>
    </div>
  )
}

export function ApplicationLayoutsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Desktop"
        title="Application layouts"
        description="Applications adapt to their window, not the page. AppLayout uses CSS container queries so the same interface works in a floating window, a split pane or a full page."
        badges={
          <>
            <StatusBadge status="stable" />
            <Badge variant="neutral">Container-first</Badge>
          </>
        }
      />

      <SectionHeading id="regions" title="Regions" />
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          ["header", "AppHeader. Stays above the content grid and carries title, actions and optional leading controls."],
          ["sidebar", "Persistent navigation at 220px by default. Hidden below a 520px container."],
          ["main", "The only required content region. It owns scrolling and min-width behavior."],
          ["inspector", "Contextual details at 280–320px. Hidden below a 900px container."],
          ["statusBar", "Pinned footer for counts, selection and connection state."],
        ].map(([region, description]) => (
          <div
            key={region}
            className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3"
          >
            <code className="font-mono text-[12px] text-tertiary">{region}</code>
            <p className="mt-1 text-body-sm text-on-surface-variant">{description}</p>
          </div>
        ))}
      </div>
      <LayoutDemo />

      <SectionHeading id="breakpoints" title="Container behavior" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Container
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Range
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Layout
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Compact", "below 520px", "Single pane. Sidebar and inspector are hidden; the host may open a sheet or drawer."],
              ["Medium", "520–899px", "220px sidebar plus primary content. Inspector remains hidden."],
              ["Expanded", "900px and above", "Persistent sidebar, main canvas and an optional 280–320px inspector."],
            ].map(([name, range, layout]) => (
              <tr key={name} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{name}</td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {range}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{layout}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="info" title="Hiding is not collapsing">
        <code>AppLayout</code> hides the sidebar and inspector when the container is too narrow. It does
        not build a drawer or sheet for you. Provide one with <code>Sheet</code> or a custom slide-over,
        and keep the same navigation items available. A toolbar button must reveal it.
      </Callout>

      <SectionHeading id="compositions" title="Composition examples" />
      <div className="docs-prose">
        <h3>Files</h3>
        <p>
          A sidebar of locations, a split content area and an inspector. The file browser supplies its
          own breadcrumbs, filter, view switcher and status count.
        </p>
      </div>
      <CodeBlock
        filename="FilesApp.tsx"
        language="tsx"
        code={`<AppLayout
  header={<AppHeader icon="folder" title="Files" subtitle="Project Atlas" />}
  sidebar={<Sidebar><NavigationList items={locations} value={folderId} /></Sidebar>}
  inspector={<InspectorPanel><InspectorSection title="Details">…</InspectorSection></InspectorPanel>}
  statusBar={<StatusBar trailing={<span className="tabular">{files.length} items</span>} />}
>
  <SplitPane defaultRatio={0.68} label="Resize list and preview">
    <FileBrowser files={files} path={path} selectedIds={selected} />
    <FilePreview file={preview} />
  </SplitPane>
</AppLayout>`}
      />
      <div className="docs-prose">
        <h3>Settings</h3>
        <p>
          Use <code>SettingsLayout</code> for section navigation and <code>SettingsGroup</code> plus{" "}
          <code>SettingsRow</code> for progressive disclosure. Its navigation appears at a 640px
          container, earlier than the AppLayout sidebar.
        </p>
      </div>
      <CodeBlock
        filename="SettingsApp.tsx"
        language="tsx"
        code={`<SettingsLayout
  navigation={[
    { id: "appearance", label: "Appearance", icon: "palette" },
    { id: "windows", label: "Windows", icon: "window" },
    { id: "shortcuts", label: "Shortcuts", icon: "keyboard" },
  ]}
  activeId={section}
  onNavigate={setSection}
>
  <SettingsPage title="Appearance" description="Theme, density and effects.">
    <SettingsGroup title="Theme">
      <SettingsRow label="High contrast" control={<Switch aria-label="High contrast" />} />
      <SettingsRow label="Visual effects" control={<Select … />} />
    </SettingsGroup>
  </SettingsPage>
</SettingsLayout>`}
      />
      <div className="docs-prose">
        <h3>Editor</h3>
        <p>
          A header, an explorer sidebar, a split editor and a status bar. Keep the inspector optional:
          diagnostics and outline panes are useful at wide containers but should not crowd a narrow
          window.
        </p>
      </div>
      <CodeBlock
        filename="EditorApp.tsx"
        language="tsx"
        code={`<AppLayout
  header={<AppHeader icon="code" title="Editor" subtitle="tokens.ts" actions={<Button size="sm">Run</Button>} />}
  sidebar={<Sidebar><SidebarSection label="Explorer"><TreeView nodes={tree} /></SidebarSection></Sidebar>}
  inspector={<InspectorPanel><InspectorSection title="Outline">…</InspectorSection></InspectorPanel>}
  statusBar={<StatusBar leading={<span>TypeScript</span>} trailing={<span className="tabular">Ln 42, Col 8</span>} />}
>
  <SplitPane defaultRatio={0.6} label="Resize editor and preview">
    <CodeEditor />
    <PreviewPane />
  </SplitPane>
</AppLayout>`}
      />

      <SectionHeading id="checklist" title="Responsive checklist" />
      <div className="docs-prose">
        <ul>
          <li>Does the primary content remain usable with the sidebar hidden?</li>
          <li>Is there a visible control that opens the hidden navigation or inspector?</li>
          <li>Do tables and toolbars scroll horizontally instead of squeezing labels?</li>
          <li>Are titles and metrics still aligned to the 4px grid at the narrowest container?</li>
          <li>Does the layout work when placed inside a window that is resized while open?</li>
          <li>Does Touch density still fit without clipping at 44px controls?</li>
          <li>Are focus order and landmarks (<code>nav</code>, <code>main</code>, <code>aside</code>) preserved when panes hide?</li>
        </ul>
      </div>
    </>
  )
}
