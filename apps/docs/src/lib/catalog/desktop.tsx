import * as React from "react"
import {
  Badge,
  Button,
  Icon,
  IconButton,
  Separator,
  type IconName,
} from "@wirtualize/wui"
import {
  ApplicationLauncher,
  ControlCenter,
  Desktop,
  DesktopContextMenu,
  DesktopProvider,
  Dock,
  NotificationCenter,
  SystemPanel,
  SystemTray,
  TaskSwitcher,
  Wallpaper,
  WorkspaceSwitcher,
  wallpaperVariants,
  useDesktop,
  useDesktopState,
  type DesktopApp,
} from "@wirtualize/wui-desktop"
import { doc } from "./types"

function PreviewApp() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-headline-md text-on-surface">Project Atlas</h3>
        <Badge variant="success" dot>Synced</Badge>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {["Design", "Engineering", "Research", "Archive"].map((folder) => (
          <div key={folder} className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] border border-outline-variant/50 bg-surface-container/40 p-2.5">
            <Icon name="folder" size={20} className="text-tertiary" />
            <span className="text-body text-on-surface">{folder}</span>
          </div>
        ))}
      </div>
      <p className="text-body-sm text-on-surface-variant">Demo fixture data. No host filesystem is accessed.</p>
    </div>
  )
}

function NotesApp() {
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <h3 className="text-headline-md text-on-surface">Notes</h3>
      <p className="text-body text-on-surface-variant">
        WUI windows host arbitrary React content, including editors and future guest surfaces.
      </p>
      <div className="mt-2 rounded-[var(--wui-radius-sm)] border border-outline-variant/50 bg-surface-container/40 p-3 font-mono text-mono-sm text-on-surface-variant">
        <p>Windows are positioned with translate3d.</p>
        <p>Pointer moves coalesce to animation frames.</p>
        <p>The store commits on pointer-up.</p>
      </div>
    </div>
  )
}

const demoApps: DesktopApp[] = [
  {
    id: "files",
    name: "Files",
    icon: "folder",
    tone: "tertiary",
    category: "Work",
    singleton: true,
    defaultSize: { width: 760, height: 460 },
    component: PreviewApp,
  },
  {
    id: "notes",
    name: "Notes",
    icon: "edit_note",
    tone: "secondary",
    category: "Work",
    defaultSize: { width: 460, height: 380 },
    component: NotesApp,
  },
]

function MiniDesktop({
  children,
  apps = demoApps,
  height = 300,
  windows = [],
}: {
  children: React.ReactNode
  apps?: DesktopApp[]
  height?: number
  windows?: Parameters<typeof Desktop>[0]["initialWindows"]
}) {
  return (
    <div className="w-full overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60">
      <DesktopProvider
        apps={apps}
        initialWindows={windows}
        defaultAppearance={{ theme: "dark", wallpaper: "aurora" }}
        className="relative"
        style={{ height }}
      >
        <div className="relative size-full overflow-hidden">
          <Wallpaper />
          {children}
        </div>
      </DesktopProvider>
    </div>
  )
}

function DesktopDemo() {
  return (
    <div className="h-[520px] w-full overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60">
      <Desktop
        apps={demoApps}
        initialWindows={[
          { appId: "files", title: "Files — Project Atlas", icon: "folder", geometry: { x: 48, y: 40, width: 620, height: 380 } },
          { appId: "notes", title: "Notes", icon: "edit_note", geometry: { x: 460, y: 150, width: 420, height: 300 } },
        ]}
        defaultAppearance={{ theme: "dark", wallpaper: "aurora" }}
        persistence={{ key: "wui-docs-desktop-demo" }}
      />
    </div>
  )
}

function WindowDemo() {
  return (
    <MiniDesktop
      height={380}
      windows={[
        {
          appId: "files",
          title: "Files — Project Atlas",
          icon: "folder",
          geometry: { x: 60, y: 40, width: 620, height: 300 },
        },
      ]}
    >
      <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-body-sm text-on-surface-variant">
        Drag the header, resize an edge, or double-click the header to maximize.
      </p>
    </MiniDesktop>
  )
}

function DockDemo() {
  return (
    <MiniDesktop
      height={240}
      windows={[
        { appId: "files", title: "Files", icon: "folder", geometry: { x: 80, y: 20, width: 520, height: 130 } },
      ]}
    >
      <Dock pinned={["files", "notes"]} />
    </MiniDesktop>
  )
}

function OpenLauncher() {
  const { store } = useDesktop()
  return (
    <div className="grid size-full place-items-center">
      <Button icon="search" onClick={() => store.setLauncherOpen(true)}>
        Open application launcher
      </Button>
      <ApplicationLauncher />
    </div>
  )
}

function LauncherDemo() {
  return (
    <MiniDesktop apps={demoApps} height={260}>
      <OpenLauncher />
    </MiniDesktop>
  )
}

function PanelDemo() {
  return (
    <MiniDesktop
      height={300}
      windows={[
        { appId: "files", title: "Files — Project Atlas", icon: "folder", geometry: { x: 90, y: 64, width: 520, height: 190 } },
      ]}
    >
      <SystemPanel />
    </MiniDesktop>
  )
}

function TrayDemo() {
  return (
    <MiniDesktop height={220}>
      <div className="absolute right-3 top-3 flex items-center gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/50 bg-surface-container/50 p-2">
        <SystemTray />
      </div>
      <p className="absolute bottom-4 left-4 max-w-xs text-body-sm text-on-surface-variant">
        The tray clusters network, audio, battery, control center and notifications.
      </p>
    </MiniDesktop>
  )
}

function WorkspaceDemo() {
  return (
    <MiniDesktop height={220}>
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <WorkspaceSwitcher />
        <p className="text-body-sm text-on-surface-variant">
          Workspace pills show running-window dots and a create action.
        </p>
      </div>
    </MiniDesktop>
  )
}

function ControlDemo() {
  return (
    <MiniDesktop height={220}>
      <div className="flex h-full items-start justify-center pt-8">
        <ControlCenter />
      </div>
    </MiniDesktop>
  )
}

function NotificationsDemo() {
  const { store } = useDesktop()
  const state = useDesktopState()
  React.useEffect(() => {
    if (state.notifications.length === 0) {
      store.pushNotification({ appId: "system", title: "Workspace created", body: "Workspace 5 is ready.", icon: "add_box" })
      store.pushNotification({ appId: "system", title: "Release build complete", body: "Docs and registry artifacts are ready.", icon: "check_circle" })
    }
  }, [store, state.notifications.length])
  return (
    <MiniDesktop height={240}>
      <div className="flex h-full items-start justify-center pt-8">
        <NotificationCenter />
      </div>
    </MiniDesktop>
  )
}

function OpenTaskSwitcher() {
  const { store } = useDesktop()
  return (
    <div className="grid size-full place-items-center">
      <Button
        icon="tab"
        variant="outline"
        onClick={() => {
          store.setLauncherOpen(false)
          window.dispatchEvent(new CustomEvent("wui:task-switcher", { detail: { open: true } }))
        }}
      >
        Open task switcher
      </Button>
      <TaskSwitcher />
    </div>
  )
}

function TaskDemo() {
  return (
    <MiniDesktop
      height={300}
      windows={[
        { appId: "files", title: "Files — Project Atlas", icon: "folder", geometry: { x: 60, y: 30, width: 480, height: 200 } },
        { appId: "notes", title: "Notes", icon: "edit_note", geometry: { x: 240, y: 90, width: 380, height: 180 } },
      ]}
    >
      <OpenTaskSwitcher />
    </MiniDesktop>
  )
}

function WallpaperDemo() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {wallpaperVariants.map((variant) => (
        <div key={variant} className="overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60">
          <div className={`h-24 w-full ${`wui-wallpaper-${variant}`}`} />
          <div className="flex items-center justify-between bg-surface-container/60 px-2 py-1.5">
            <span className="text-label capitalize text-on-surface">{variant}</span>
            <span className="text-[11px] text-on-surface-variant">Generated</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function ContextDemoDesktop() {
  function ContextArea() {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="rounded-[var(--wui-radius-md)] border border-dashed border-outline-variant/70 px-6 py-4 text-body text-on-surface-variant">
          Right-click this workspace
        </div>
      </div>
    )
  }
  return (
    <MiniDesktop height={220}>
      <DesktopContextMenu>
        <div className="size-full">
          <ContextArea />
        </div>
      </DesktopContextMenu>
    </MiniDesktop>
  )
}

const iconRow = (icons: IconName[]) => (
  <div className="flex items-center gap-2">
    {icons.map((icon) => (
      <span key={icon} className="grid size-8 place-items-center rounded-[var(--wui-radius-sm)] bg-surface-container">
        <Icon name={icon} size={18} />
      </span>
    ))}
  </div>
)
void iconRow

export const desktopDocs = [
  doc({
    slug: "desktop",
    title: "Desktop",
    description:
      "Complete, isolated desktop surface: wallpaper, measured workspace canvas, windows, system panel, dock, launcher, task switcher and context menu.",
    category: "Desktop",
    status: "stable",
    exports: ["Desktop", "DesktopProvider", "useDesktop", "useDesktopState"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      {
        title: "Reference desktop",
        description: "Each Desktop owns its store, appearance and persistence scope.",
        code: `<div className="h-dvh">\n  <Desktop apps={apps} initialWindows={windows} defaultAppearance={{ theme: "dark" }} />\n</div>`,
        Demo: DesktopDemo,
      },
    ],
    props: [
      { name: "apps", type: "DesktopApp[]", required: true, description: "Application registry with icons, default sizes and window components." },
      { name: "initialWindows", type: "WindowSpec[]", description: "Windows created on first mount when no session is restored." },
      { name: "workspaceCount", type: "number", default: "4", description: "Initial workspace count." },
      { name: "appearance / defaultAppearance / onAppearanceChange", type: "DesktopAppearance", description: "Theme, density, effects, contrast and wallpaper." },
      { name: "persistence", type: "{ key, storage? }", description: "Scoped session and appearance persistence." },
      { name: "showPanel / showDock / showLauncher / showTaskSwitcher / showContextMenu", type: "boolean", default: "true", description: "Toggle shell layers for custom compositions." },
      { name: "enableShortcuts", type: "boolean", default: "true", description: "Scoped keyboard dispatch inside the owning desktop." },
    ],
    accessibility: [
      "Desktop root is focusable and the workspace is a labeled region.",
      "Shortcuts only dispatch for events inside the owning desktop root.",
      "No global singleton, CSS reset or viewport assumption is installed.",
    ],
    limitations: [
      "Radix portals render at the document body; very nested desktop stacks may need portal container customization.",
    ],
  }),
  doc({
    slug: "window",
    title: "Window",
    description:
      "Draggable, resizable window with unified header, focus/stacking, snapping, minimize/maximize/fullscreen and arbitrary React content.",
    category: "Desktop",
    status: "stable",
    exports: ["Window", "WindowFrame", "WindowHeader", "WindowControls", "WindowMenu"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      {
        title: "Interactive window",
        code: `<Window window={window} appContent={<FilesApp />} />`,
        Demo: WindowDemo,
      },
    ],
    props: [
      { name: "window", type: "DesktopWindow", required: true, description: "Store window state: geometry, mode, z-index, workspace." },
      { name: "appContent", type: "ReactNode", description: "Arbitrary window content; may host guest surfaces." },
      { name: "header", type: "ReactNode", description: "Custom header; defaults to WindowHeader." },
      { name: "showControls", type: "boolean", default: "true", description: "Minimize, maximize and close controls." },
      { name: "focused", type: "boolean", description: "Override focus styling when composing a custom shell." },
    ],
    accessibility: [
      "Windows use role=dialog with an accessible title; modal windows set aria-modal.",
      "Resize handles are pointer-only; provide window menu or keyboard alternatives for sizing.",
      "Inactive windows mute title text but maintain required contrast.",
      "Every window action — snap zones, maximize, fullscreen, workspace moves and close — is available from the visible Window menu.",
    ],
    limitations: [
      "Resize handles are pointer-only; the Window menu covers snapping but not free keyboard resize yet.",
    ],
  }),
  doc({
    slug: "dock",
    title: "Dock & taskbar",
    description: "Floating application dock with running indicators, minimized windows and tooltips; dense taskbar alternative.",
    category: "Desktop",
    status: "stable",
    exports: ["Dock", "DockItem", "Taskbar"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Floating dock", code: `<Dock pinned={["files", "notes"]} />`, Demo: DockDemo },
    ],
    props: [
      { name: "pinned", type: "string[]", description: "Application ids to pin; defaults to all registered apps." },
      { name: "showLauncher", type: "boolean", default: "true", description: "Launcher button at the leading edge." },
      { name: "onOpenLauncher", type: "() => void", description: "Override launcher behavior." },
    ],
    accessibility: [
      "Dock is a labeled toolbar; every item has an accessible name including running state.",
      "Tooltips appear above icons and supplement the label.",
      "Active item click minimizes; running item click restores or focuses.",
    ],
  }),
  doc({
    slug: "system-panel",
    title: "SystemPanel",
    description:
      "Top 32px glass panel: application menu, workspace pills, clock/notifications and system tray.",
    category: "Desktop",
    status: "stable",
    exports: ["SystemPanel", "SystemTray"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Panel and tray", code: `<SystemPanel />`, Demo: PanelDemo },
      { title: "Tray cluster", code: `<SystemTray />`, Demo: TrayDemo },
    ],
    props: [
      { name: "appName / appIcon", type: "string", description: "Fallback application identity when no window is focused." },
      { name: "showWorkspaces", type: "boolean", default: "true", description: "Shows the workspace switcher." },
    ],
    accessibility: [
      "Clock exposes an accessible notifications trigger; date/time use tabular numerals.",
      "Tray buttons have labels for network, volume and battery.",
      "Panel is Tier 2 chrome and remains opaque under Performance effects.",
    ],
  }),
  doc({
    slug: "workspace-switcher",
    title: "WorkspaceSwitcher",
    description: "Numeric workspace pills with active state, running-window dots and a visible create action.",
    category: "Desktop",
    status: "stable",
    exports: ["WorkspaceSwitcher"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Workspace pills", code: `<WorkspaceSwitcher />`, Demo: WorkspaceDemo },
    ],
    props: [
      { name: "compact", type: "boolean", default: "false", description: "Dense numeric presentation." },
    ],
    accessibility: [
      "Each pill is a toggle with aria-pressed and a label including window count.",
      "Alt+1..9 are preferences; the pills are the guaranteed visible alternative.",
    ],
  }),
  doc({
    slug: "control-center",
    title: "ControlCenter",
    description: "Tier 3 appearance popover for theme, density, effects profile, wallpaper and high contrast.",
    category: "Desktop",
    status: "stable",
    exports: ["ControlCenter", "ControlCenterContent"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Appearance controls", code: `<ControlCenter />`, Demo: ControlDemo },
    ],
    props: [
      { name: "trigger", type: "ReactNode", description: "Custom trigger; defaults to a tune icon button." },
      { name: "align", type: '"start" | "center" | "end"', default: '"end"', description: "Popover alignment." },
    ],
    accessibility: [
      "Theme and density use pressed states; effects use a labeled radio-like list.",
      "High contrast is a switch with explanatory text.",
      "Changes are scoped to the owning desktop.",
    ],
  }),
  doc({
    slug: "notification-center",
    title: "NotificationCenter",
    description: "Notification popover with unread state, timestamps, dismiss actions and a calm empty state.",
    category: "Desktop",
    status: "stable",
    exports: ["NotificationCenter"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Notification list", code: `<NotificationCenter />`, Demo: NotificationsDemo },
    ],
    props: [
      { name: "trigger", type: "ReactNode", description: "Custom trigger; defaults to a bell icon." },
      { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Popover alignment." },
    ],
    accessibility: [
      "Unread state is conveyed by a dot and text, not color alone.",
      "Dismiss buttons have per-notification labels.",
      "Notifications are instance-scoped; no global notification bus.",
    ],
  }),
  doc({
    slug: "task-switcher",
    title: "TaskSwitcher",
    description: "Keyboard-first window switcher across workspaces with focusable cards and visible workspace labels.",
    category: "Desktop",
    status: "stable",
    exports: ["TaskSwitcher"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Switch windows", code: `<TaskSwitcher />`, Demo: TaskDemo },
    ],
    props: [
      { name: "none", type: "—", description: "Reads windows and workspaces from the owning desktop store." },
    ],
    accessibility: [
      "Dialog semantics with a focusable container and arrow-key selection.",
      "Enter switches workspace and focuses the window; Escape closes.",
      "The dock and panel provide visible alternatives to Alt+/.",
    ],
  }),
  doc({
    slug: "wallpaper",
    title: "Wallpaper",
    description: "Token-derived desktop backgrounds that adapt to light, dark and custom themes, with optional host imagery.",
    category: "Desktop",
    status: "stable",
    exports: ["Wallpaper", "wallpaperVariants"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Four generated variants", code: `<Wallpaper variant="aurora" />`, Demo: WallpaperDemo },
    ],
    props: [
      { name: "variant", type: '"aurora" | "dune" | "meadow" | "graphite"', default: '"aurora"', description: "Generated background." },
      { name: "src", type: "string", description: "Optional host image; replaces the generated gradient." },
      { name: "overlay", type: "boolean", default: "true", description: "Subtle scrim for chrome contrast." },
    ],
    accessibility: [
      "Wallpaper is decorative and hidden from assistive technology.",
      "Translucent chrome contrast must be verified against bright and high-variation wallpapers.",
    ],
  }),
  doc({
    slug: "application-launcher",
    title: "ApplicationLauncher",
    description: "Desktop-scoped command launcher combining registered applications, workspaces and system actions.",
    category: "Desktop",
    status: "stable",
    exports: ["ApplicationLauncher"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Launcher", description: "Backed by the desktop store; toggled by Mod+K or Alt+Space inside the desktop.", code: `<ApplicationLauncher />`, Demo: LauncherDemo },
    ],
    props: [
      { name: "none", type: "—", description: "Uses registered apps and the scoped desktop store." },
    ],
    accessibility: [
      "Inherits command palette combobox/listbox semantics and focus trapping.",
      "Every command also has a dock, panel or context-menu alternative.",
    ],
  }),
  doc({
    slug: "desktop-context-menu",
    title: "DesktopContextMenu",
    description: "Workspace context menu for launcher, workspace management, wallpaper, effects and settings.",
    category: "Desktop",
    status: "stable",
    exports: ["DesktopContextMenu"],
    importFrom: "@wirtualize/wui-desktop",
    examples: [
      { title: "Right-click workspace", code: `<DesktopContextMenu><canvas /></DesktopContextMenu>`, Demo: ContextDemoDesktop },
    ],
    props: [
      { name: "children", type: "ReactElement", required: true, description: "Single region that receives the context-menu gesture." },
      { name: "onOpenLauncher", type: "() => void", description: "Override launcher behavior." },
    ],
    accessibility: [
      "All context actions are also available in the panel, dock or settings.",
      "Keyboard users can open the context menu with Shift+F10.",
    ],
  }),
]

void Separator
void IconButton
