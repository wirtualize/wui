import * as React from "react"
import { cn } from "../lib/cn"

const clampPercent = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

// ----------------------------------------------------------------- SplitPane

export interface SplitPaneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: [React.ReactNode, React.ReactNode]
  orientation?: "horizontal" | "vertical"
  defaultRatio?: number
  ratio?: number
  onRatioChange?: (ratio: number) => void
  minRatio?: number
  maxRatio?: number
  /** Accessible name for the resize separator. */
  label?: string
  separatorClassName?: string
}

/**
 * Two-pane split view with a draggable separator. Pointer updates are
 * coalesced to animation frames; keyboard arrows move the divider in 2% steps.
 */
export function SplitPane({
  children,
  orientation = "horizontal",
  defaultRatio = 0.5,
  ratio: controlled,
  onRatioChange,
  minRatio = 0.15,
  maxRatio = 0.85,
  label = "Resize panels",
  className,
  separatorClassName,
  ...props
}: SplitPaneProps) {
  const [internal, setInternal] = React.useState(defaultRatio)
  const ratio = controlled ?? internal
  const containerRef = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<number | null>(null)
  const latest = React.useRef(ratio)
  const horizontal = orientation === "horizontal"

  const commit = (next: number) => {
    const clamped = clampPercent(next, minRatio, maxRatio)
    latest.current = clamped
    if (controlled === undefined) setInternal(clamped)
    onRatioChange?.(clamped)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    document.body.style.cursor = horizontal ? "col-resize" : "row-resize"
    document.body.style.userSelect = "none"

    const move = (moveEvent: PointerEvent) => {
      const position = horizontal
        ? (moveEvent.clientX - rect.left) / rect.width
        : (moveEvent.clientY - rect.top) / rect.height
      latest.current = position
      if (frame.current !== null) return
      frame.current = requestAnimationFrame(() => {
        frame.current = null
        commit(latest.current)
      })
    }
    const up = () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
      commit(latest.current)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      handle.removeEventListener("pointermove", move)
      handle.removeEventListener("pointerup", up)
      handle.removeEventListener("pointercancel", up)
    }
    handle.addEventListener("pointermove", move)
    handle.addEventListener("pointerup", up)
    handle.addEventListener("pointercancel", up)
  }

  React.useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    },
    [],
  )

  const percent = Math.round(ratio * 100)
  return (
    <div
      ref={containerRef}
      data-slot="split-pane"
      className={cn("flex min-h-0 min-w-0 flex-1", horizontal ? "flex-row" : "flex-col", className)}
      {...props}
    >
      <div
        className="flex min-h-0 min-w-0 flex-col overflow-hidden"
        style={{ flexBasis: `${ratio * 100}%`, flexGrow: 0, flexShrink: 0 }}
      >
        {children[0]}
      </div>
      <div
        role="separator"
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={Math.round(minRatio * 100)}
        aria-valuemax={Math.round(maxRatio * 100)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={(event) => {
          const delta = event.shiftKey ? 0.1 : 0.02
          if (event.key === (horizontal ? "ArrowLeft" : "ArrowUp")) {
            event.preventDefault()
            commit(ratio - delta)
          } else if (event.key === (horizontal ? "ArrowRight" : "ArrowDown")) {
            event.preventDefault()
            commit(ratio + delta)
          } else if (event.key === "Home") {
            event.preventDefault()
            commit(minRatio)
          } else if (event.key === "End") {
            event.preventDefault()
            commit(maxRatio)
          }
        }}
        className={cn(
          "wui-focus group relative z-10 flex shrink-0 items-center justify-center bg-transparent",
          horizontal ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize",
          separatorClassName,
        )}
      >
        <span
          className={cn(
            "rounded-full bg-outline-variant/60 transition-colors duration-100 group-hover:bg-primary group-focus-visible:bg-primary",
            horizontal ? "h-8 w-1" : "h-1 w-8",
          )}
        />
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">{children[1]}</div>
    </div>
  )
}

// --------------------------------------------------------- Resizable panels

interface GroupContextValue {
  direction: "horizontal" | "vertical"
  sizes: Record<string, number>
  setSize: (id: string, size: number) => void
  startResize: (event: React.PointerEvent, before: string, after: string) => void
  minPercent: number
}

const GroupContext = React.createContext<GroupContextValue | null>(null)

export interface ResizablePanelGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "horizontal" | "vertical"
  minPercent?: number
}

export const ResizablePanelGroup = React.forwardRef<HTMLDivElement, ResizablePanelGroupProps>(
  ({ className, direction = "horizontal", minPercent = 12, children, ...props }, ref) => {
    const [sizes, setSizes] = React.useState<Record<string, number>>({})
    const containerRef = React.useRef<HTMLDivElement>(null)
    const frame = React.useRef<number | null>(null)

    const childrenArray = React.Children.toArray(children)
    const panelIds = childrenArray
      .filter((child): child is React.ReactElement<ResizablePanelProps> =>
        React.isValidElement(child) ? child.type === ResizablePanel : false,
      )
      .map((child) => child.props.id)

    React.useEffect(() => {
      setSizes((current) => {
        if (panelIds.every((id) => current[id] !== undefined)) return current
        const initial: Record<string, number> = {}
        for (const [index, id] of panelIds.entries()) {
          const element = childrenArray.find(
            (child): child is React.ReactElement<ResizablePanelProps> =>
              React.isValidElement(child) &&
              child.type === ResizablePanel &&
              (child as React.ReactElement<ResizablePanelProps>).props.id === id,
          )
          initial[id] = element?.props.defaultSize ?? 100 / panelIds.length
          void index
        }
        return { ...initial, ...current }
      })
      // Panel identities are stable for the lifetime of a group.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [panelIds.join(":")])

    const startResize = (event: React.PointerEvent, before: string, after: string) => {
      event.preventDefault()
      const handle = event.currentTarget as HTMLElement
      handle.setPointerCapture(event.pointerId)
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const startBefore = sizes[before] ?? 50
      const startAfter = sizes[after] ?? 50
      const total = startBefore + startAfter
      const startPosition = direction === "horizontal" ? event.clientX : event.clientY
      const dimension = direction === "horizontal" ? rect.width : rect.height
      document.body.style.userSelect = "none"
      document.body.style.cursor = direction === "horizontal" ? "col-resize" : "row-resize"

      let latest = 0
      const move = (moveEvent: PointerEvent) => {
        const position = direction === "horizontal" ? moveEvent.clientX : moveEvent.clientY
        latest = ((position - startPosition) / dimension) * 100
        if (frame.current !== null) return
        frame.current = requestAnimationFrame(() => {
          frame.current = null
          setSizes((current) => {
            const nextBefore = Math.min(
              Math.max(startBefore + latest, minPercent),
              total - minPercent,
            )
            return { ...current, [before]: nextBefore, [after]: total - nextBefore }
          })
        })
      }
      const up = () => {
        if (frame.current !== null) cancelAnimationFrame(frame.current)
        frame.current = null
        document.body.style.userSelect = ""
        document.body.style.cursor = ""
        handle.removeEventListener("pointermove", move)
        handle.removeEventListener("pointerup", up)
        handle.removeEventListener("pointercancel", up)
      }
      handle.addEventListener("pointermove", move)
      handle.addEventListener("pointerup", up)
      handle.addEventListener("pointercancel", up)
    }

    const contextValue = React.useMemo(
      () => ({
        direction,
        sizes,
        setSize: (id: string, size: number) => setSizes((s) => ({ ...s, [id]: size })),
        startResize,
        minPercent,
      }),
      // startResize closes over sizes, which is intentionally live.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [direction, sizes, minPercent],
    )

    let panelIndex = 0
    const rendered = childrenArray.map((child, index) => {
      if (!React.isValidElement(child)) return child
      if (child.type === ResizablePanel) {
        panelIndex += 1
        return child
      }
      if (child.type === ResizableHandle) {
        const before = panelIds[panelIndex - 1]
        const after = panelIds[panelIndex]
        if (!before || !after) return child
        return React.cloneElement(child as React.ReactElement<ResizableHandleProps>, {
          before,
          after,
        })
      }
      void index
      return child
    })

    return (
      <GroupContext.Provider value={contextValue}>
        <div
          ref={(node) => {
            containerRef.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
          }}
          data-slot="resizable-panel-group"
          className={cn(
            "flex min-h-0 min-w-0 flex-1 overflow-hidden",
            direction === "horizontal" ? "flex-row" : "flex-col",
            className,
          )}
          {...props}
        >
          {rendered}
        </div>
      </GroupContext.Provider>
    )
  },
)
ResizablePanelGroup.displayName = "ResizablePanelGroup"

export interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string
  defaultSize?: number
  minSize?: number
}

export const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  ({ className, id, defaultSize, children, style, ...props }, ref) => {
    const group = React.useContext(GroupContext)
    const size = group?.sizes[id] ?? defaultSize ?? 50
    return (
      <div
        ref={ref}
        data-panel-id={id}
        className={cn("flex min-h-0 min-w-0 flex-col overflow-hidden", className)}
        style={{ flexBasis: `${size}%`, flexGrow: 0, flexShrink: 0, ...style }}
        {...props}
      >
        {children}
      </div>
    )
  },
)
ResizablePanel.displayName = "ResizablePanel"

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  before?: string
  after?: string
  label?: string
}

export const ResizableHandle = React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  ({ className, before, after, label = "Resize panel", ...props }, ref) => {
    const group = React.useContext(GroupContext)
    if (!group || !before || !after) return null
    const horizontal = group.direction === "horizontal"
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-label={label}
        tabIndex={0}
        onPointerDown={(event) => group.startResize(event, before, after)}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 5 : 2
          const beforeSize = group.sizes[before] ?? 50
          const afterSize = group.sizes[after] ?? 50
          const total = beforeSize + afterSize
          if (event.key === (horizontal ? "ArrowLeft" : "ArrowUp")) {
            event.preventDefault()
            const next = Math.max(group.minPercent, beforeSize - step)
            group.setSize(before, next)
            group.setSize(after, total - next)
          } else if (event.key === (horizontal ? "ArrowRight" : "ArrowDown")) {
            event.preventDefault()
            const next = Math.min(total - group.minPercent, beforeSize + step)
            group.setSize(before, next)
            group.setSize(after, total - next)
          }
        }}
        className={cn(
          "wui-focus group relative z-10 flex shrink-0 items-center justify-center",
          horizontal ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize",
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "rounded-full bg-outline-variant/60 transition-colors duration-100 group-hover:bg-primary group-focus-visible:bg-primary",
            horizontal ? "h-8 w-1" : "h-1 w-8",
          )}
        />
      </div>
    )
  },
)
ResizableHandle.displayName = "ResizableHandle"
