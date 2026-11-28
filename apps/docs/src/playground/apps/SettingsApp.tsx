import * as React from "react"
import {
  AppHeader,
  AppLayout,
  ApplicationIcon,
  Badge,
  Icon,
  PropertyGrid,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SettingsGroup,
  SettingsLayout,
  SettingsPage,
  SettingsRow,
  Switch,
  type NavigationItem,
} from "@wirtualize/wui"
import {
  useDesktop,
  useDesktopState,
  type DesktopAppProps,
  type DesktopAppearance,
} from "@wirtualize/wui-desktop"

const sections: NavigationItem[] = [
  { id: "appearance", label: "Appearance", icon: "palette" },
  { id: "desktop", label: "Desktop & windows", icon: "grid_view" },
  { id: "workspace", label: "Workspace", icon: "workspaces" },
  { id: "about", label: "About", icon: "info" },
]

const wallpapers: Array<{ value: DesktopAppearance["wallpaper"]; label: string; icon: string }> = [
  { value: "aurora", label: "Aurora", icon: "blur_on" },
  { value: "dune", label: "Dune", icon: "landscape" },
  { value: "meadow", label: "Meadow", icon: "grass" },
  { value: "graphite", label: "Graphite", icon: "contrast" },
]

export function SettingsApp({ windowId }: DesktopAppProps) {
  const [activeId, setActiveId] = React.useState("appearance")
  const { appearance, setAppearance, store } = useDesktop()
  const state = useDesktopState()
  const activeWorkspace =
    state.workspaces.find((workspace) => workspace.id === state.activeWorkspaceId) ??
    state.workspaces[0]

  const activeWindowCount = state.windows.filter(
    (window) => window.workspaceId === state.activeWorkspaceId,
  ).length
  const focusedWindow = state.windows.find((window) => window.id === state.focusedWindowId)

  return (
    <AppLayout
      header={
        <AppHeader
          icon="settings"
          title="Settings"
          subtitle="Demo preferences"
          actions={
            <Badge variant="neutral" dot>
              Not persisted
            </Badge>
          }
        />
      }
      data-window-id={windowId}
    >
      <SettingsLayout
        className="min-h-0 flex-1"
        navigation={sections}
        activeId={activeId}
        onNavigate={setActiveId}
      >
        {activeId === "appearance" ? (
          <SettingsPage
            icon="palette"
            title="Appearance"
            description="Theme, density and effects apply to this playground desktop immediately. Preferences live in memory for the demo."
          >
            <SettingsGroup title="Theme" description="Both polarities are first-class WUI themes.">
              <SettingsRow
                label="Theme"
                description="Follow the system or choose a fixed polarity."
                icon="contrast"
                htmlFor="settings-theme"
                control={
                  <Select
                    value={appearance.theme}
                    onValueChange={(value) =>
                      setAppearance({ theme: value as DesktopAppearance["theme"] })
                    }
                  >
                    <SelectTrigger id="settings-theme" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
              <SettingsRow
                label="Density"
                description="Controls row height and information density across the desktop."
                icon="density_medium"
                htmlFor="settings-density"
                control={
                  <Select
                    value={appearance.density}
                    onValueChange={(value) =>
                      setAppearance({ density: value as DesktopAppearance["density"] })
                    }
                  >
                    <SelectTrigger id="settings-density" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">Compact</SelectItem>
                      <SelectItem value="comfortable">Comfortable</SelectItem>
                      <SelectItem value="touch">Touch</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
              <SettingsRow
                label="Visual effects"
                description="Changes blur, tinting and motion without changing geometry."
                icon="auto_awesome"
                htmlFor="settings-effects"
                control={
                  <Select
                    value={appearance.effects}
                    onValueChange={(value) =>
                      setAppearance({ effects: value as DesktopAppearance["effects"] })
                    }
                  >
                    <SelectTrigger id="settings-effects" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rich">Rich</SelectItem>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
              <SettingsRow
                label="High contrast"
                description="Strengthens structural borders and text contrast."
                icon="accessibility_new"
                htmlFor="settings-contrast"
                control={
                  <Switch
                    id="settings-contrast"
                    checked={appearance.contrast === "high"}
                    onCheckedChange={(checked) =>
                      setAppearance({ contrast: checked ? "high" : "normal" })
                    }
                  />
                }
              />
            </SettingsGroup>

            <SettingsGroup
              title="Wallpaper"
              description="Wallpapers are decorative fixtures from the WUI desktop package."
            >
              <div className="grid grid-cols-2 gap-2 p-3 @[560px]:grid-cols-4">
                {wallpapers.map((wallpaper) => {
                  const selected = appearance.wallpaper === wallpaper.value
                  return (
                    <button
                      key={wallpaper.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAppearance({ wallpaper: wallpaper.value })}
                      className={[
                        "wui-focus flex min-h-20 flex-col items-center justify-center gap-2 rounded-[var(--wui-radius-md)] border p-3",
                        "transition-[background-color,border-color,color] duration-100",
                        selected
                          ? "border-primary bg-primary-container/40 text-on-primary-container"
                          : "border-outline-variant/70 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container",
                      ].join(" ")}
                    >
                      <span
                        aria-hidden
                        className={[
                          "grid size-10 place-items-center rounded-full",
                          selected
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container text-on-surface-variant",
                        ].join(" ")}
                      >
                        <Icon name={wallpaper.icon} size={20} />
                      </span>
                      <span className="text-label font-medium">{wallpaper.label}</span>
                    </button>
                  )
                })}
              </div>
            </SettingsGroup>

            <div className="flex items-center gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/50 px-3 py-2.5 text-body-sm text-on-surface-variant">
              <Icon name="info" size={18} />
              Appearance changes are applied through useDesktop().setAppearance and are not saved to
              a server.
            </div>
          </SettingsPage>
        ) : null}

        {activeId === "desktop" ? (
          <SettingsPage
            icon="grid_view"
            title="Desktop & windows"
            description="Read-only statistics from the in-memory demo window manager, plus automatic tiling for the active workspace."
          >
            <SettingsGroup title="Window management">
              <SettingsRow
                label="Automatic tiling"
                description={
                  activeWorkspace
                    ? `Arrange windows in workspace ${activeWorkspace.name} into equal columns.`
                    : "Arrange windows in the active workspace into equal columns."
                }
                icon="dashboard"
                htmlFor="settings-tiling"
                control={
                  <Switch
                    id="settings-tiling"
                    checked={Boolean(activeWorkspace?.tiling)}
                    onCheckedChange={(checked) => {
                      if (activeWorkspace) store.setTiling(activeWorkspace.id, checked)
                    }}
                  />
                }
              />
              <SettingsRow
                label="Window gap"
                description="Structural spacing between floated and tiled windows."
                icon="space_dashboard"
                control={<span className="tabular text-body text-on-surface">8 px</span>}
              />
              <SettingsRow
                label="Snap zones"
                description="Edge and corner snapping is available while dragging a window."
                icon="select_all"
                control={<Badge variant="success">Enabled</Badge>}
              />
            </SettingsGroup>

            <SettingsGroup
              title="Current session"
              description="Values update as demo windows open and close."
            >
              <SettingsRow
                label="Open windows"
                icon="web_asset"
                control={
                  <span className="tabular text-body text-on-surface">{state.windows.length}</span>
                }
              />
              <SettingsRow
                label="Windows in active workspace"
                icon="workspaces"
                control={
                  <span className="tabular text-body text-on-surface">{activeWindowCount}</span>
                }
              />
              <SettingsRow
                label="Focused window"
                icon="filter_center_focus"
                control={
                  <span className="max-w-44 truncate text-body text-on-surface">
                    {focusedWindow?.title ?? "None"}
                  </span>
                }
              />
              <SettingsRow
                label="Workspaces"
                icon="space_dashboard"
                control={
                  <span className="tabular text-body text-on-surface">
                    {state.workspaces.length}
                  </span>
                }
              />
            </SettingsGroup>

            <div className="flex items-start gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/50 px-3 py-2.5 text-body-sm text-on-surface-variant">
              <Icon name="info" size={18} className="mt-0.5" />
              Tiling changes the demo window layout only. It does not control any host or operating
              system.
            </div>
          </SettingsPage>
        ) : null}

        {activeId === "workspace" ? (
          <SettingsPage
            icon="workspaces"
            title="Workspace"
            description="A fixture view of the demo desktops. Switching workspaces from here would hide this settings window, so the overview stays read-only."
          >
            <SettingsGroup
              title="Workspaces"
              description="Window counts are derived from in-memory state."
            >
              <PropertyGrid
                className="p-3"
                groups={[
                  {
                    id: "workspace-overview",
                    items: state.workspaces.map((workspace) => {
                      const count = state.windows.filter(
                        (window) => window.workspaceId === workspace.id,
                      ).length
                      const active = workspace.id === state.activeWorkspaceId
                      return {
                        id: workspace.id,
                        label: `Workspace ${workspace.name}`,
                        value: (
                          <span className="flex items-center gap-2">
                            <span className="tabular">
                              {count} {count === 1 ? "window" : "windows"}
                            </span>
                            {workspace.tiling ? (
                              <Badge size="sm" variant="tertiary">
                                Tiled
                              </Badge>
                            ) : null}
                            {active ? (
                              <Badge size="sm" variant="primary">
                                Active
                              </Badge>
                            ) : null}
                          </span>
                        ),
                      }
                    }),
                  },
                ]}
              />
            </SettingsGroup>

            <SettingsGroup
              title="Workspace isolation"
              description="Each desktop owns its own store and theme."
            >
              <SettingsRow
                label="Active workspace"
                icon="radio_button_checked"
                control={<Badge variant="primary">Workspace {activeWorkspace?.name ?? "1"}</Badge>}
              />
              <SettingsRow
                label="Persistence"
                description="This demo does not enable a storage adapter."
                icon="save"
                control={<Badge variant="neutral">In memory</Badge>}
              />
            </SettingsGroup>
          </SettingsPage>
        ) : null}

        {activeId === "about" ? (
          <SettingsPage title="About WUI">
            <div className="flex flex-col gap-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest p-4 @[560px]:flex-row @[560px]:items-center">
              <ApplicationIcon icon="widgets" name="Wirtualize WUI" size={64} tone="primary" />
              <div className="min-w-0 flex-1">
                <h2 className="text-headline-md text-on-surface">Wirtualize WUI</h2>
                <p className="mt-0.5 text-body text-on-surface-variant">
                  A React-first desktop interface kit with framework-independent design tokens.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge variant="primary">WUI 0.1.0</Badge>
                  <Badge variant="neutral">React 19</Badge>
                  <Badge variant="neutral">Demo build</Badge>
                </div>
              </div>
            </div>

            <SettingsGroup title="Build information">
              <SettingsRow
                label="WUI version"
                icon="deployed_code"
                control={<span className="tabular text-body text-on-surface">0.1.0</span>}
              />
              <SettingsRow
                label="Desktop package"
                icon="desktop_windows"
                control={<span className="tabular text-body text-on-surface">0.1.0</span>}
              />
              <SettingsRow
                label="Runtime"
                icon="bolt"
                control={<span className="text-body text-on-surface">React 19</span>}
              />
              <SettingsRow
                label="Demo data"
                icon="science"
                control={<Badge variant="warning">Fixture only</Badge>}
              />
            </SettingsGroup>

            <div className="rounded-[var(--wui-radius-md)] border border-warning/30 bg-warning-container/30 p-3">
              <p className="text-title font-medium text-on-warning-container">
                Demo data disclaimer
              </p>
              <p className="mt-1 text-body text-on-surface-variant">
                Every file, document, process and measurement shown in this playground is
                artificial. The demos do not access the host filesystem, processes or WebMachine.
              </p>
            </div>
          </SettingsPage>
        ) : null}
      </SettingsLayout>
    </AppLayout>
  )
}
