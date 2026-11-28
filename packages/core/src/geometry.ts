/**
 * Window geometry helpers. Pure math, no DOM or React.
 */
export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Bounds extends Rect {}

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max)

export const clampRect = (rect: Rect, bounds: Bounds): Rect => ({
  x: clamp(rect.x, -rect.width / 2, bounds.width - rect.width / 2),
  y: clamp(rect.y, 0, Math.max(0, bounds.height - rect.height / 2)),
  width: clamp(rect.width, 1, bounds.width),
  height: clamp(rect.height, 1, bounds.height),
})

export const rectsIntersect = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y

/**
 * Concentric corner radius rule from DESIGN.md:
 * innerRadius = max(4px, outerRadius - padding) for padded controls, 0 for flush edges.
 */
export const concentricRadius = (outer: number, padding: number, flush = false): number => {
  if (flush) return 0
  return Math.max(4, outer - padding)
}

export type ResizeEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

export const MIN_WINDOW_WIDTH = 320
export const MIN_WINDOW_HEIGHT = 200

export interface ResizeUpdate {
  edge: ResizeEdge
  startRect: Rect
  /** Pointer delta in px since the resize gesture started. */
  dx: number
  dy: number
  bounds: Bounds
  minWidth?: number
  minHeight?: number
}

export const resizeRect = ({
  edge,
  startRect,
  dx,
  dy,
  bounds,
  minWidth = MIN_WINDOW_WIDTH,
  minHeight = MIN_WINDOW_HEIGHT,
}: ResizeUpdate): Rect => {
  const rect = { ...startRect }
  const west = edge.includes("w")
  const east = edge.includes("e")
  const north = edge.includes("n")
  const south = edge.includes("s")

  if (east) rect.width = clamp(startRect.width + dx, minWidth, bounds.width - startRect.x)
  if (west) {
    const width = clamp(startRect.width - dx, minWidth, startRect.x + startRect.width)
    rect.x = startRect.x + startRect.width - width
    rect.width = width
  }
  if (south) rect.height = clamp(startRect.height + dy, minHeight, bounds.height - startRect.y)
  if (north) {
    const height = clamp(startRect.height - dy, minHeight, startRect.y + startRect.height)
    rect.y = startRect.y + startRect.height - height
    rect.height = height
  }
  return rect
}

export const snapZoneGeometry = (zone: SnapZone, bounds: Bounds, gap: number): Rect => {
  const double = gap * 2
  const half = gap * 1.5
  const width = bounds.width
  const height = bounds.height
  const originX = bounds.x
  const originY = bounds.y
  switch (zone) {
    case "left-half": {
      const zoneWidth = width / 2 - gap * 1.5
      return { x: originX + gap, y: originY + gap, width: zoneWidth, height: height - double }
    }
    case "right-half": {
      const zoneWidth = width / 2 - gap * 1.5
      return {
        x: originX + width - gap - zoneWidth,
        y: originY + gap,
        width: zoneWidth,
        height: height - double,
      }
    }
    case "top-half":
      return { x: originX + gap, y: originY + gap, width: width - double, height: height / 2 - half }
    case "bottom-half": {
      const zoneHeight = height / 2 - gap * 1.5
      return {
        x: originX + gap,
        y: originY + height - gap - zoneHeight,
        width: width - double,
        height: zoneHeight,
      }
    }
    case "left-two-thirds": {
      const zoneWidth = (width * 2) / 3 - gap * 1.5
      return { x: originX + gap, y: originY + gap, width: zoneWidth, height: height - double }
    }
    case "right-two-thirds": {
      const zoneWidth = (width * 2) / 3 - gap * 1.5
      return {
        x: originX + width - gap - zoneWidth,
        y: originY + gap,
        width: zoneWidth,
        height: height - double,
      }
    }
    case "left-third": {
      const zoneWidth = width / 3 - gap * 1.5
      return { x: originX + gap, y: originY + gap, width: zoneWidth, height: height - double }
    }
    case "right-third": {
      const zoneWidth = width / 3 - gap * 1.5
      return {
        x: originX + width - gap - zoneWidth,
        y: originY + gap,
        width: zoneWidth,
        height: height - double,
      }
    }
    case "top-left": {
      const zoneWidth = width / 2 - gap * 1.5
      const zoneHeight = height / 2 - gap * 1.5
      return { x: originX + gap, y: originY + gap, width: zoneWidth, height: zoneHeight }
    }
    case "top-right": {
      const zoneWidth = width / 2 - gap * 1.5
      const zoneHeight = height / 2 - gap * 1.5
      return {
        x: originX + width - gap - zoneWidth,
        y: originY + gap,
        width: zoneWidth,
        height: zoneHeight,
      }
    }
    case "bottom-left": {
      const zoneWidth = width / 2 - gap * 1.5
      const zoneHeight = height / 2 - gap * 1.5
      return {
        x: originX + gap,
        y: originY + height - gap - zoneHeight,
        width: zoneWidth,
        height: zoneHeight,
      }
    }
    case "bottom-right": {
      const zoneWidth = width / 2 - gap * 1.5
      const zoneHeight = height / 2 - gap * 1.5
      return {
        x: originX + width - gap - zoneWidth,
        y: originY + height - gap - zoneHeight,
        width: zoneWidth,
        height: zoneHeight,
      }
    }
    case "maximize":
      return { x: originX + gap, y: originY + gap, width: width - double, height: height - double }
  }
}

export type SnapZone =
  | "left-half"
  | "right-half"
  | "top-half"
  | "bottom-half"
  | "left-two-thirds"
  | "right-two-thirds"
  | "left-third"
  | "right-third"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "maximize"

/**
 * Edge proximity detection for drag-to-snap. Returns the snap zone the pointer
 * is currently hinting at, or null when the pointer is in free space.
 */
export const snapZoneFromPointer = (
  pointerX: number,
  pointerY: number,
  bounds: Bounds,
  threshold = 24,
): SnapZone | null => {
  const { width, height } = bounds
  const nearLeft = pointerX <= threshold
  const nearRight = pointerX >= width - threshold
  const nearTop = pointerY <= threshold
  const nearBottom = pointerY >= height - threshold
  const topCorner = pointerY <= height / 3
  const bottomCorner = pointerY >= height - height / 3

  if (nearLeft && topCorner) return "top-left"
  if (nearLeft && bottomCorner) return "bottom-left"
  if (nearLeft) return "left-half"
  if (nearRight && topCorner) return "top-right"
  if (nearRight && bottomCorner) return "bottom-right"
  if (nearRight) return "right-half"
  if (nearTop) return "top-half"
  if (nearBottom) return "bottom-half"
  return null
}

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
