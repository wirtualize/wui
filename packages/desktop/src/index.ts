import "./styles.css"

export {
  DesktopProvider,
  DEFAULT_APPEARANCE,
  handleDesktopShortcut,
  useDesktop,
  useDesktopState,
  useDesktopWindow,
} from "./desktop-provider"
export type {
  DesktopApp,
  DesktopAppProps,
  DesktopAppearance,
  DesktopContextValue,
  DesktopPersistence,
  DesktopProviderProps,
  WallpaperVariant,
} from "./desktop-provider"

export { Desktop, WindowManager } from "./desktop"
export type { DesktopProps } from "./desktop"

export { Window, WindowControls, WindowFrame, WindowHeader, WindowMenu } from "./window"
export type { WindowControlsProps, WindowFrameProps, WindowHeaderProps, WindowProps } from "./window"

export { Dock, DockItem, Taskbar } from "./dock"
export type { DockItemProps, DockProps, TaskbarProps } from "./dock"

export {
  ControlCenter,
  ControlCenterContent,
  NotificationCenter,
  SystemPanel,
  SystemTray,
  TaskSwitcher,
  WorkspaceSwitcher,
} from "./panel"
export type { SystemPanelProps } from "./panel"

export { ApplicationLauncher } from "./launcher"
export { Wallpaper, wallpaperVariants } from "./wallpaper"
export type { WallpaperProps } from "./wallpaper"
export { DesktopContextMenu } from "./context-menu"
export type { DesktopContextMenuProps } from "./context-menu"

export type {
  DesktopNotification,
  DesktopState,
  DesktopWindow,
  WindowMode,
  Workspace,
  WindowSpec,
} from "@wirtualize/wui-core"
