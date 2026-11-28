import { describe, expect, it } from "vitest"
import {
  type Bounds,
  type Rect,
  type ResizeEdge,
  type SnapZone,
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  clampRect,
  concentricRadius,
  resizeRect,
  snapZoneFromPointer,
  snapZoneGeometry,
} from "../index"

const bounds: Bounds = { x: 0, y: 0, width: 1000, height: 800 }

const approxRect = (rect: Rect): Record<string, number> => ({
  x: rect.x,
  y: rect.y,
  width: rect.width,
  height: rect.height,
})

describe("concentricRadius", () => {
  it("subtracts padding from the outer radius for padded controls", () => {
    expect(concentricRadius(18, 6)).toBe(12)
    expect(concentricRadius(10, 4)).toBe(6)
    expect(concentricRadius(14, 2)).toBe(12)
  })

  it("never drops below the 4px floor", () => {
    expect(concentricRadius(10, 8)).toBe(4)
    expect(concentricRadius(6, 6)).toBe(4)
    expect(concentricRadius(4, 4)).toBe(4)
  })

  it("returns 0 for flush edges", () => {
    expect(concentricRadius(18, 6, true)).toBe(0)
    expect(concentricRadius(10, 0, true)).toBe(0)
  })
})

describe("clampRect", () => {
  it("keeps an in-bounds rect untouched", () => {
    const rect: Rect = { x: 100, y: 100, width: 400, height: 300 }
    expect(clampRect(rect, bounds)).toEqual(rect)
  })

  it("lets at most half a window hang off left/right edges", () => {
    expect(clampRect({ x: -600, y: 10, width: 400, height: 300 }, bounds).x).toBe(-200)
    expect(clampRect({ x: 900, y: 10, width: 400, height: 300 }, bounds).x).toBe(800)
  })

  it("clamps y between 0 and the lower half window", () => {
    expect(clampRect({ x: 10, y: -50, width: 400, height: 300 }, bounds).y).toBe(0)
    expect(clampRect({ x: 10, y: 900, width: 400, height: 300 }, bounds).y).toBe(650)
    expect(clampRect({ x: 10, y: 650, width: 400, height: 300 }, bounds).y).toBe(650)
  })

  it("clamps width and height to the bounds and a 1px floor", () => {
    expect(clampRect({ x: 0, y: 0, width: 0, height: 0 }, bounds)).toMatchObject({
      width: 1,
      height: 1,
    })
    expect(clampRect({ x: 0, y: 0, width: 5000, height: 4000 }, bounds)).toMatchObject({
      width: 1000,
      height: 800,
    })
  })
})

describe("resizeRect", () => {
  const start: Rect = { x: 100, y: 100, width: 400, height: 300 }

  const resize = (edge: ResizeEdge, dx: number, dy: number, overrides: Partial<Parameters<typeof resizeRect>[0]> = {}): Rect =>
    resizeRect({ edge, startRect: start, dx, dy, bounds, ...overrides })

  it.each<[ResizeEdge, number, number, Rect]>([
    ["e", 100, 0, { x: 100, y: 100, width: 500, height: 300 }],
    ["w", -100, 0, { x: 0, y: 100, width: 500, height: 300 }],
    ["s", 0, 100, { x: 100, y: 100, width: 400, height: 400 }],
    ["n", 0, -100, { x: 100, y: 0, width: 400, height: 400 }],
    ["ne", 100, -100, { x: 100, y: 0, width: 500, height: 400 }],
    ["nw", -100, -100, { x: 0, y: 0, width: 500, height: 400 }],
    ["se", 100, 100, { x: 100, y: 100, width: 500, height: 400 }],
    ["sw", -100, 100, { x: 0, y: 100, width: 500, height: 400 }],
  ])("resizes the %s edge", (edge, dx, dy, expected) => {
    expect(approxRect(resize(edge, dx, dy))).toEqual(approxRect(expected))
  })

  it("enforces the default minimum window size", () => {
    expect(resize("e", -500, 0).width).toBe(MIN_WINDOW_WIDTH)
    expect(resize("s", 0, -500).height).toBe(MIN_WINDOW_HEIGHT)
    expect(resize("w", 500, 0).width).toBe(MIN_WINDOW_WIDTH)
    expect(resize("n", 0, 500).height).toBe(MIN_WINDOW_HEIGHT)
  })

  it("honors custom minimum sizes", () => {
    expect(resize("e", -500, 0, { minWidth: 450 }).width).toBe(450)
    expect(resize("s", 0, -500, { minHeight: 250 }).height).toBe(250)
  })

  it("keeps the window inside the bounds", () => {
    expect(resize("e", 2000, 0).width).toBe(bounds.width - start.x)
    expect(resize("s", 0, 2000).height).toBe(bounds.height - start.y)
    expect(resize("w", -2000, 0).x).toBe(bounds.x)
    expect(resize("w", -2000, 0).width).toBe(start.x + start.width)
    expect(resize("n", 0, -2000).y).toBe(bounds.y)
    expect(resize("n", 0, -2000).height).toBe(start.y + start.height)
  })

  it("keeps the opposite edge fixed while resizing", () => {
    const east = resize("e", 120, 0)
    expect(east.x).toBe(start.x)
    const west = resize("w", -120, 0)
    expect(west.x + west.width).toBe(start.x + start.width)
    const north = resize("n", 0, -120)
    expect(north.y + north.height).toBe(start.y + start.height)
    const south = resize("s", 0, 120)
    expect(south.y).toBe(start.y)
  })
})

describe("snapZoneGeometry", () => {
  const zoneBounds: Bounds = { x: 0, y: 0, width: 1200, height: 800 }
  const gap = 8
  const half = 12
  const double = 16

  const zone = (name: SnapZone): Rect => snapZoneGeometry(name, zoneBounds, gap)

  it.each<[SnapZone, Rect]>([
    ["left-half", { x: gap, y: gap, width: 600 - half, height: 800 - double }],
    ["right-half", { x: 1200 - gap - (600 - half), y: gap, width: 600 - half, height: 800 - double }],
    ["top-half", { x: gap, y: gap, width: 1200 - double, height: 400 - half }],
    ["bottom-half", { x: gap, y: 800 - gap - (400 - half), width: 1200 - double, height: 400 - half }],
    ["left-two-thirds", { x: gap, y: gap, width: 800 - half, height: 800 - double }],
    ["right-two-thirds", { x: 1200 - gap - (800 - half), y: gap, width: 800 - half, height: 800 - double }],
    ["left-third", { x: gap, y: gap, width: 400 - half, height: 800 - double }],
    ["right-third", { x: 1200 - gap - (400 - half), y: gap, width: 400 - half, height: 800 - double }],
    ["top-left", { x: gap, y: gap, width: 600 - half, height: 400 - half }],
    ["top-right", { x: 1200 - gap - (600 - half), y: gap, width: 600 - half, height: 400 - half }],
    ["bottom-left", { x: gap, y: 800 - gap - (400 - half), width: 600 - half, height: 400 - half }],
    ["bottom-right", { x: 1200 - gap - (600 - half), y: 800 - gap - (400 - half), width: 600 - half, height: 400 - half }],
    ["maximize", { x: gap, y: gap, width: 1200 - double, height: 800 - double }],
  ])("computes %s geometry", (name, expected) => {
    expect(approxRect(zone(name))).toEqual(approxRect(expected))
  })

  it("respects the configured gap and increases spacing with a larger gap", () => {
    const noGapLeft = snapZoneGeometry("left-half", zoneBounds, 0)
    expect(noGapLeft).toEqual({ x: 0, y: 0, width: 600, height: 800 })

    const gappyLeft = snapZoneGeometry("left-half", zoneBounds, 16)
    const gappyRight = snapZoneGeometry("right-half", zoneBounds, 16)
    expect(gappyLeft.x).toBe(16)
    expect(gappyLeft.y).toBe(16)
    expect(gappyRight.x - (gappyLeft.x + gappyLeft.width)).toBe(16)
  })

  it("leaves no overlap between complementary zones", () => {
    const pairs: [SnapZone, SnapZone][] = [
      ["left-half", "right-half"],
      ["top-half", "bottom-half"],
      ["left-third", "right-third"],
      ["left-third", "right-two-thirds"],
      ["left-two-thirds", "right-third"],
      ["top-left", "top-right"],
      ["top-left", "bottom-left"],
      ["bottom-left", "bottom-right"],
      ["top-right", "bottom-right"],
    ]
    for (const [first, second] of pairs) {
      const a = zone(first)
      const b = zone(second)
      const horizontalGap = b.x - (a.x + a.width)
      const verticalGap = b.y - (a.y + a.height)
      const separated = Math.max(horizontalGap, verticalGap)
      expect(separated).toBeGreaterThanOrEqual(gap)
    }
  })

  it("honors the configured gap on right and bottom edges (known bug: right/bottom zones are flush)", () => {
    const right = zone("right-half")
    const bottom = zone("bottom-half")
    expect(right.x + right.width).toBeLessThanOrEqual(zoneBounds.x + zoneBounds.width - gap + 1e-9)
    expect(bottom.y + bottom.height).toBeLessThanOrEqual(zoneBounds.y + zoneBounds.height - gap + 1e-9)
  })

  it("keeps every zone inside the bounds with left/top margins", () => {
    for (const name of [
      "left-half",
      "right-half",
      "top-half",
      "bottom-half",
      "left-two-thirds",
      "right-two-thirds",
      "left-third",
      "right-third",
      "top-left",
      "top-right",
      "bottom-left",
      "bottom-right",
      "maximize",
    ] as SnapZone[]) {
      const rect = zone(name)
      expect(rect.width).toBeGreaterThan(0)
      expect(rect.height).toBeGreaterThan(0)
      expect(rect.x).toBeGreaterThanOrEqual(zoneBounds.x + gap)
      expect(rect.y).toBeGreaterThanOrEqual(zoneBounds.y + gap)
      expect(rect.x + rect.width).toBeLessThanOrEqual(zoneBounds.x + zoneBounds.width + 1e-9)
      expect(rect.y + rect.height).toBeLessThanOrEqual(zoneBounds.y + zoneBounds.height + 1e-9)
    }
  })
})

describe("snapZoneFromPointer", () => {
  const pointerBounds: Bounds = { x: 0, y: 0, width: 1000, height: 600 }

  it.each<[number, number, SnapZone]>([
    [10, 10, "top-left"],
    [10, 590, "bottom-left"],
    [990, 10, "top-right"],
    [990, 590, "bottom-right"],
    [10, 300, "left-half"],
    [990, 300, "right-half"],
    [500, 10, "top-half"],
    [500, 590, "bottom-half"],
  ])("detects zone for pointer (%i, %i)", (x, y, expected) => {
    expect(snapZoneFromPointer(x, y, pointerBounds)).toBe(expected)
  })

  it("returns null in free space and beyond the threshold", () => {
    expect(snapZoneFromPointer(500, 300, pointerBounds)).toBeNull()
    expect(snapZoneFromPointer(25, 300, pointerBounds)).toBeNull()
    expect(snapZoneFromPointer(500, 25, pointerBounds)).toBeNull()
  })

  it("treats the threshold as inclusive on edges and exclusive in the middle", () => {
    expect(snapZoneFromPointer(24, 300, pointerBounds)).toBe("left-half")
    expect(snapZoneFromPointer(25, 300, pointerBounds)).toBeNull()
    expect(snapZoneFromPointer(976, 300, pointerBounds)).toBe("right-half")
    expect(snapZoneFromPointer(975, 300, pointerBounds)).toBeNull()
  })

  it("uses vertical thirds for corner detection", () => {
    expect(snapZoneFromPointer(5, 200, pointerBounds)).toBe("top-left")
    expect(snapZoneFromPointer(5, 201, pointerBounds)).toBe("left-half")
    expect(snapZoneFromPointer(5, 399, pointerBounds)).toBe("left-half")
    expect(snapZoneFromPointer(5, 400, pointerBounds)).toBe("bottom-left")
  })
})
