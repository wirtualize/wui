import * as React from "react"
import { CommandPalette, type CommandItem } from "@wirtualize/wui"
import { useDesktop, useDesktopState } from "./desktop-provider"

/**
 * Desktop application launcher. Backed by the scoped desktop store; renders
 * only when open and closes after an action is selected.
 */
export function ApplicationLauncher() {
  const { apps, openApp, store, appearance, setAppearance } = useDesktop()
  const state = useDesktopState()

  const items = React.useMemo<CommandItem[]>(() => {
    const appItems: CommandItem[] = apps.map((app) => ({
      id: `app-${app.id}`,
      label: app.name,
      description: app.description,
      category: "Applications",
      icon: app.icon,
      keywords: [app.id, ...(app.keywords ?? [])],
      onSelect: () => openApp(app.id),
    }))
    const actions: CommandItem[] = [
      {
        id: "action-settings",
        label: "Open settings",
        description: "Appearance, density and effects",
        category: "Desktop",
        icon: "settings",
        keywords: ["preferences", "theme"],
        onSelect: () => openApp("settings"),
      },
      {
        id: "action-theme",
        label: appearance.theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        category: "Desktop",
        icon: appearance.theme === "dark" ? "light_mode" : "dark_mode",
        onSelect: () =>
          setAppearance({ theme: appearance.theme === "dark" ? "light" : "dark" }),
      },
      {
        id: "action-effects",
        label:
          appearance.effects === "performance"
            ? "Enable rich visual effects"
            : "Reduce visual effects",
        category: "Desktop",
        icon: "auto_awesome",
        keywords: ["performance", "blur", "glass"],
        onSelect: () =>
          setAppearance({
            effects: appearance.effects === "performance" ? "rich" : "performance",
          }),
      },
      {
        id: "action-new-workspace",
        label: "Create workspace",
        category: "Workspaces",
        icon: "add_box",
        onSelect: () => {
          const id = store.createWorkspace()
          store.switchWorkspace(id)
        },
      },
      ...state.workspaces.map((workspace, index) => ({
        id: `workspace-${workspace.id}`,
        label: `Switch to workspace ${workspace.name}`,
        description: workspace.tiling ? "Automatic tiling enabled" : undefined,
        category: "Workspaces",
        icon: index === 0 ? "looks_one" : "tag",
        keywords: [`workspace ${index + 1}`],
        onSelect: () => store.switchWorkspace(workspace.id),
      })),
      {
        id: "action-notifications",
        label: "Show notifications",
        category: "System",
        icon: "notifications",
        onSelect: () => store.markNotificationsRead(),
      },
    ]
    return [...appItems, ...actions]
  }, [apps, openApp, appearance.theme, appearance.effects, setAppearance, store, state.workspaces])

  return (
    <CommandPalette
      open={state.launcherOpen}
      onOpenChange={(open) => store.setLauncherOpen(open)}
      items={items}
      placeholder="Search applications, workspaces and actions…"
      label="Application launcher"
    />
  )
}
