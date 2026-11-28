import * as React from "react"
import {
  type DesktopWindow,
  type Rect,
  type SnapZone,
  resizeRect,
  snapZoneFromPointer,
  snapZoneGeometry,
  type ResizeEdge,
} from "@wirtualize/wui-core"
import {
  cn,
  Icon,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Skeleton,
} from "@wirtualize/wui"
import { useDesktop } from "./desktop-provider"

export interface WindowControlsProps {
  windowId: string
  mode?: DesktopWindow["mode"]
  onMinimize?: () => void
  onMaximize?: () => void
  onClose?: () => void
  className?: string
}

export function WindowControls({
  windowId,
  mode = "normal",
  onMinimize,
  onMaximize,
  onClose,
  className,
}: WindowControlsProps) {
  const { store } = useDesktop()
  const maximized = mode === "maximized"
  return (
    <div className={cn("flex items-center gap-0.5", className)} data-window-controls>
      <IconButton
        icon="remove"
        label="Minimize window"
        size="icon-sm"
        className="rounded-[var(--wui-radius-sm)]"
        onClick={onMinimize ?? (() => store.minimizeWindow(windowId))}
      />
      <IconButton
        icon={maximized ? "close_full" : "open_in_full"}
        label={maximized ? "Restore window" : "Maximize window"}
        size="icon-sm"
        className="rounded-[var(--wui-radius-sm)]"
        onClick={onMaximize ?? (() => store.toggleMaximize(windowId))}
      />
      <IconButton
        icon="close"
        label="Close window"
        size="icon-sm"
        className="rounded-[var(--wui-radius-sm)]"
        onClick={onClose ?? (() => store.closeWindow(windowId))}
      />
    </div>
  )
}


const SNAP_MENU: { zone: SnapZone; label: string; icon: string }[] = [
  { zone: "left-half", label: "Left half", icon: "align_horizontal_left" },
  { zone: "right-half", label: "Right half", icon: "align_horizontal_right" },
  { zone: "top-half", label: "Top half", icon: "align_vertical_top" },
  { zone: "bottom-half", label: "Bottom half", icon: "align_vertical_bottom" },
  { zone: "left-two-thirds", label: "Left two thirds", icon: "width_wide" },
  { zone: "right-two-thirds", label: "Right two thirds", icon: "width_wide" },
  { zone: "left-third", label: "Left third", icon: "width_normal" },
  { zone: "right-third", label: "Right third", icon: "width_normal" },
  { zone: "top-left", label: "Top left", icon: "north_west" },
  { zone: "top-right", label: "Top right", icon: "north_east" },
  { zone: "bottom-left", label: "Bottom left", icon: "south_west" },
  { zone: "bottom-right", label: "Bottom right", icon: "south_east" },
]

/** Visible window menu: every window action has a pointer-accessible path. */
export function WindowMenu({ windowId, mode }: { windowId: string; mode: DesktopWindow["mode"] }) {
  const { store, state } = useDesktop()
  const desktopWindow = state.windows.find((candidate) => candidate.id === windowId)
  const fullscreen = mode === "fullscreen"

  return (
    <Menu>
      <MenuTrigger asChild>
        <IconButton
          icon="more_vert"
          label="Window menu"
          size="icon-sm"
          className="rounded-[var(--wui-radius-sm)]"
        />
      </MenuTrigger>
      <MenuContent align="end" className="w-60">
        <MenuLabel>Window</MenuLabel>
        <MenuItem icon="remove" onSelect={() => store.minimizeWindow(windowId)}>
          Minimize
        </MenuItem>
        <MenuItem
          icon={mode === "maximized" ? "close_full" : "open_in_full"}
          onSelect={() => store.toggleMaximize(windowId)}
        >
          {mode === "maximized" ? "Restore window" : "Maximize"}
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger icon="grid_view">Snap to</MenuSubTrigger>
          <MenuSubContent>
            {SNAP_MENU.map((entry) => (
              <MenuItem key={entry.zone} icon={entry.icon} onSelect={() => store.snapWindow(windowId, entry.zone)}>
                {entry.label}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
        <MenuItem
          icon={fullscreen ? "fullscreen_exit" : "fullscreen"}
          shortcut="Alt+Shift+F"
          onSelect={() => store.setFullscreen(windowId, !fullscreen)}
        >
          {fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        </MenuItem>
        <MenuSeparator />
        <MenuSub>
          <MenuSubTrigger icon="space_dashboard">Move to workspace</MenuSubTrigger>
          <MenuSubContent>
            {state.workspaces.map((workspace) => (
              <MenuItem
                key={workspace.id}
                icon={desktopWindow?.workspaceId === workspace.id ? "check" : "tag"}
                onSelect={() => store.moveToWorkspace(windowId, workspace.id)}
              >
                Workspace {workspace.name}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuItem icon="close" danger onSelect={() => store.closeWindow(windowId)}>
          Close window
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

export interface WindowHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onPointerDown"> {
  title: string
  icon?: string
  focused?: boolean
  windowId?: string
  mode?: DesktopWindow["mode"]
  /** Custom leading content, rendered before the title. */
  leading?: React.ReactNode
  actions?: React.ReactNode
  showControls?: boolean
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>
  headerRef?: React.Ref<HTMLDivElement>
  onDoubleClick?: React.MouseEventHandler<HTMLDivElement>
}

export function WindowHeader({
  title,
  icon,
  focused = true,
  windowId,
  mode,
  leading,
  actions,
  showControls = true,
  className,
  children,
  headerRef,
  ...props
}: WindowHeaderProps) {
  return (
    <div
      ref={headerRef}
      data-slot="window-header"
      data-window-drag-handle
      className={cn("wui-window-header", focused ? "text-on-surface" : "text-on-surface-variant", className)}
      {...props}
    >
      {leading}
      {icon ? <Icon name={icon} size={16} className="shrink-0 opacity-80" /> : null}
      <h2 className="min-w-0 flex-1 truncate text-title font-medium">{title}</h2>
      {children}
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      {windowId ? <WindowMenu windowId={windowId} mode={mode ?? "normal"} /> : null}
      {showControls && windowId ? <WindowControls windowId={windowId} mode={mode} /> : null}
    </div>
  )
}

const RESIZE_EDGES: ResizeEdge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"]

interface GestureState {
  rect: Rect
  zone: SnapZone | null
}

/** Keep application trees from re-rendering on every drag frame. */
const WindowContent = React.memo(function WindowContent({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-2 p-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      {children}
    </React.Suspense>
  )
})

export interface WindowProps extends React.HTMLAttributes<HTMLDivElement> {
  window: DesktopWindow
  appName?: string
  appIcon?: string
  appContent?: React.ReactNode
  /** Custom header; defaults to a unified WUI header bar. */
  header?: React.ReactNode
  showControls?: boolean
  focused?: boolean
  children?: React.ReactNode
}

/**
 * Floating, draggable, resizable window. Direct manipulation bypasses React
 * state per pointer event: geometry is coalesced to animation frames and
 * committed to the store once on pointer-up.
 */
export function Window({
  window: desktopWindow,
  appName,
  appIcon,
  appContent,
  header,
  showControls = true,
  focused,
  className,
  children,
  style,
  ...props
}: WindowProps) {
  const { store, state } = useDesktop()
  const isFocused = focused ?? state.focusedWindowId === desktopWindow.id
  const [gesture, setGesture] = React.useState<GestureState | null>(null)
  const [entering, setEntering] = React.useState(true)
  const gestureRef = React.useRef<GestureState | null>(null)
  const frameRef = React.useRef<number | null>(null)
  const cleanupRef = React.useRef<(() => void) | null>(null)
  const windowRef = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const timer = window.setTimeout(() => setEntering(false), 280)
    return () => window.clearTimeout(timer)
  }, [])

  React.useEffect(
    () => () => {
      cleanupRef.current?.()
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  const minimized = desktopWindow.mode === "minimized"
  const rect = gesture?.rect ?? desktopWindow.geometry
  const modal = Boolean(desktopWindow.parentWindowId)
  const resizable = !minimized && desktopWindow.mode !== "fullscreen" && desktopWindow.mode !== "maximized"

  const scheduleGesture = (next: GestureState) => {
    gestureRef.current = next
    if (frameRef.current !== null) return
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null
      setGesture(gestureRef.current)
    })
  }

  const canvasRect = (element: Element): DOMRect | null =>
    element.closest("[data-desktop-canvas]")?.getBoundingClientRect() ?? null

  const beginMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    // Portaled menus/popovers bubble through the React tree; only drag when the
    // pointer started inside the header DOM itself.
    if (!event.currentTarget.contains(target)) return
    if (target.closest("[data-window-controls], button, input, [role='button'], [role='menuitem']")) return
    store.focusWindow(desktopWindow.id)
    const canvas = canvasRect(event.currentTarget)
    if (!canvas) return
    const header = event.currentTarget.getBoundingClientRect()
    const pointerX = event.clientX - canvas.left
    const pointerY = event.clientY - canvas.top
    let startRect = desktopWindow.geometry
    if (desktopWindow.mode === "maximized" || desktopWindow.mode === "fullscreen" || desktopWindow.mode === "snapped") {
      const restore = desktopWindow.restoreGeometry ?? { width: 880, height: 560 }
      const ratioX = (event.clientX - header.left) / Math.max(header.width, 1)
      startRect = {
        width: restore.width,
        height: restore.height,
        x: pointerX - restore.width * Math.min(Math.max(ratioX, 0.1), 0.9),
        y: pointerY - event.currentTarget.offsetHeight / 2,
      }
    }
    const startX = event.clientX
    const startY = event.clientY
    const element = event.currentTarget
    element.setPointerCapture(event.pointerId)
    document.body.style.userSelect = "none"

    const initial: GestureState = { rect: startRect, zone: null }
    setGesture(initial)
    gestureRef.current = initial

    const move = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      const next: Rect = {
        x: startRect.x + dx,
        y: Math.max(0, startRect.y + dy),
        width: startRect.width,
        height: startRect.height,
      }
      const zone = snapZoneFromPointer(
        moveEvent.clientX - canvas.left,
        moveEvent.clientY - canvas.top,
        store.bounds,
        28,
      )
      scheduleGesture({ rect: next, zone })
    }

    const end = () => {
      document.body.style.userSelect = ""
      element.removeEventListener("pointermove", move)
      element.removeEventListener("pointerup", end)
      element.removeEventListener("pointercancel", end)
      cleanupRef.current = null
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
      const final = gestureRef.current
      setGesture(null)
      gestureRef.current = null
      if (!final) return
      if (final.zone) store.snapWindow(desktopWindow.id, final.zone)
      else store.resizeWindow(desktopWindow.id, final.rect)
    }

    cleanupRef.current = end
    element.addEventListener("pointermove", move)
    element.addEventListener("pointerup", end)
    element.addEventListener("pointercancel", end)
  }

  const beginResize = (event: React.PointerEvent<HTMLDivElement>, edge: ResizeEdge) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    store.focusWindow(desktopWindow.id)
    const element = event.currentTarget
    element.setPointerCapture(event.pointerId)
    const startRect = desktopWindow.geometry
    const startX = event.clientX
    const startY = event.clientY
    document.body.style.userSelect = "none"
    document.body.style.cursor = getComputedStyle(element).cursor

    const move = (moveEvent: PointerEvent) => {
      const next = resizeRect({
        edge,
        startRect,
        dx: moveEvent.clientX - startX,
        dy: moveEvent.clientY - startY,
        bounds: store.bounds,
      })
      scheduleGesture({ rect: next, zone: null })
    }
    const end = () => {
      document.body.style.userSelect = ""
      document.body.style.cursor = ""
      element.removeEventListener("pointermove", move)
      element.removeEventListener("pointerup", end)
      element.removeEventListener("pointercancel", end)
      cleanupRef.current = null
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
      const final = gestureRef.current
      setGesture(null)
      gestureRef.current = null
      if (final) store.resizeWindow(desktopWindow.id, final.rect)
    }
    cleanupRef.current = end
    element.addEventListener("pointermove", move)
    element.addEventListener("pointerup", end)
    element.addEventListener("pointercancel", end)
  }

  const previewRect =
    gesture?.zone && gesture.zone !== "maximize"
      ? snapZoneGeometry(gesture.zone, store.bounds, 8)
      : null

  return (
    <>
      {previewRect ? (
        <div
          aria-hidden
          className="wui-snap-preview"
          style={{
            transform: `translate3d(${previewRect.x}px, ${previewRect.y}px, 0)`,
            width: previewRect.width,
            height: previewRect.height,
          }}
        />
      ) : null}
      <section
        ref={windowRef}
        role="dialog"
        aria-label={desktopWindow.title}
        aria-modal={modal || undefined}
        tabIndex={-1}
        data-slot="window"
        data-window-id={desktopWindow.id}
        data-focused={isFocused ? "true" : "false"}
        data-mode={desktopWindow.mode}
        data-minimizing={minimized ? "true" : "false"}
        data-entering={entering ? "true" : "false"}
        inert={minimized || undefined}
        className={cn("wui-window", className)}
        style={
          {
            width: rect.width,
            height: rect.height,
            transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
            zIndex: desktopWindow.zIndex,
            "--wui-window-x": `${rect.x}px`,
            "--wui-window-y": `${rect.y}px`,
            ...style,
          } as React.CSSProperties
        }
        onPointerDown={() => {
          if (!isFocused) store.focusWindow(desktopWindow.id)
        }}
        {...props}
      >
        {header ?? (
          <WindowHeader
            title={desktopWindow.title}
            icon={appIcon ?? desktopWindow.icon}
            windowId={desktopWindow.id}
            mode={desktopWindow.mode}
            focused={isFocused}
            showControls={showControls}
            onPointerDown={beginMove}
            onDoubleClick={(event) => {
              if (!event.currentTarget.contains(event.target as Node)) return
              if ((event.target as HTMLElement).closest("[data-window-controls], button")) return
              store.toggleMaximize(desktopWindow.id)
            }}
          />
        )}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <WindowContent>
            {children ?? appContent ?? (
              <div className="grid size-full place-items-center p-6 text-center text-body text-on-surface-variant">
                {appName ? `${appName} has no content.` : "This window is empty."}
              </div>
            )}
          </WindowContent>
        </div>
        {resizable
          ? RESIZE_EDGES.map((edge) => (
              <div
                key={edge}
                aria-hidden
                className={cn("wui-resize-handle", `wui-resize-${edge}`)}
                onPointerDown={(event) => beginResize(event, edge)}
              />
            ))
          : null}
      </section>
    </>
  )
}

/** Minimal frame for hosts that need window chrome without the manager. */
export type WindowFrameProps = React.HTMLAttributes<HTMLDivElement> & { focused?: boolean }

export function WindowFrame({
  children,
  className,
  focused = true,
  ...props
}: WindowFrameProps) {
  return (
    <div
      data-slot="window-frame"
      data-focused={focused ? "true" : "false"}
      className={cn("wui-window relative", className)}
      style={{ width: "100%", height: "100%" }}
      {...props}
    >
      {children}
    </div>
  )
}
