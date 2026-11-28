import * as React from "react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Icon,
} from "@wirtualize/wui"
import { useDesktop, type WallpaperVariant } from "./desktop-provider"

export interface DesktopContextMenuProps {
  children: React.ReactElement
  onOpenLauncher?: () => void
}

/** Desktop-level context menu for the workspace canvas. */
export function DesktopContextMenu({ children, onOpenLauncher }: DesktopContextMenuProps) {
  const { store, openApp, apps, appearance, setAppearance } = useDesktop()
  const wallpapers: WallpaperVariant[] = ["aurora", "dune", "meadow", "graphite"]

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-60">
        <ContextMenuLabel>Desktop</ContextMenuLabel>
        <ContextMenuItem
          icon="apps"
          shortcut="Ctrl K"
          onSelect={() => (onOpenLauncher ? onOpenLauncher() : store.setLauncherOpen(true))}
        >
          Open launcher
        </ContextMenuItem>
        <ContextMenuItem
          icon="add_box"
          onSelect={() => {
            const id = store.createWorkspace()
            store.switchWorkspace(id)
          }}
        >
          Create workspace
        </ContextMenuItem>
        <ContextMenuItem
          icon="swap_horiz"
          onSelect={() => {
            const state = store.getState()
            const index = state.workspaces.findIndex(
              (workspace) => workspace.id === state.activeWorkspaceId,
            )
            const next = state.workspaces[(index + 1) % state.workspaces.length]
            if (next) store.switchWorkspace(next.id)
          }}
        >
          Next workspace
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger icon="wallpaper">Change wallpaper</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            {wallpapers.map((variant) => (
              <ContextMenuItem
                key={variant}
                onSelect={() => setAppearance({ wallpaper: variant })}
                icon={appearance.wallpaper === variant ? "check" : "image"}
              >
                {variant[0]!.toUpperCase() + variant.slice(1)}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem
          icon="tune"
          onSelect={() =>
            setAppearance({ effects: appearance.effects === "rich" ? "performance" : "rich" })
          }
        >
          {appearance.effects === "rich" ? "Reduce effects" : "Enable rich effects"}
        </ContextMenuItem>
        <ContextMenuSeparator />
        {apps.slice(0, 3).map((app) => (
          <ContextMenuItem key={app.id} icon={app.icon} onSelect={() => openApp(app.id)}>
            Open {app.name}
          </ContextMenuItem>
        ))}
        <ContextMenuSeparator />
        <ContextMenuItem icon="settings" onSelect={() => openApp("settings")}>
          Desktop settings
        </ContextMenuItem>
        <ContextMenuItem
          icon="info"
          onSelect={() =>
            store.pushNotification({
              appId: "system",
              title: "Wirtualize WUI",
              body: "Reference desktop · WUI 0.1.0",
              icon: "info",
            })
          }
        >
          About this desktop
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
