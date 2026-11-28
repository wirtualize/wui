import { describe, expect, it } from "vitest"
import { fuzzyMatch, rankFuzzy, type FuzzyItem } from "../index"

const charsAt = (target: string, indices: number[]): string =>
  indices.map((index) => target[index] ?? "?").join("")

describe("fuzzyMatch", () => {
  it("returns a neutral match for an empty query", () => {
    expect(fuzzyMatch("", "Settings")).toEqual({ score: 1, indices: [] })
    expect(fuzzyMatch("   ", "Settings")).toEqual({ score: 1, indices: [] })
  })

  it("returns null when the query cannot fit or cannot be matched", () => {
    expect(fuzzyMatch("settings", "set")).toBeNull()
    expect(fuzzyMatch("zzz", "Settings")).toBeNull()
    expect(fuzzyMatch("stg", "settings")).not.toBeNull()
  })

  it("prefers an exact prefix over a later substring", () => {
    const prefix = fuzzyMatch("set", "Settings")
    const substring = fuzzyMatch("set", "Reset")
    expect(prefix).not.toBeNull()
    expect(substring).not.toBeNull()
    expect(prefix!.score).toBeGreaterThan(substring!.score)
    expect(prefix!.indices).toEqual([0, 1, 2])
    expect(substring!.indices).toEqual([2, 3, 4])
  })

  it("rewards word-boundary prefixes over non-boundary prefixes", () => {
    const boundary = fuzzyMatch("term", "Open Terminal")
    const middle = fuzzyMatch("term", "Xterminal")
    expect(boundary!.score).toBeGreaterThan(middle!.score)
  })

  it("finds direct substrings and returns their indices", () => {
    const result = fuzzyMatch("min", "Terminal")
    expect(result).not.toBeNull()
    expect(result!.indices).toEqual([3, 4, 5])
    expect(charsAt("Terminal", result!.indices)).toBe("min")
  })

  it("falls back to an ordered subsequence with gaps", () => {
    const result = fuzzyMatch("clr", "Calendar")
    expect(result).not.toBeNull()
    expect(result!.indices).toEqual([0, 2, 7])
    expect(charsAt("Calendar", result!.indices)).toBe("Clr")
    expect(result!.score).toBeGreaterThan(0)
  })

  it("is case-insensitive", () => {
    const upper = fuzzyMatch("FILE", "File Manager")
    const lower = fuzzyMatch("file", "File Manager")
    expect(upper).toEqual(lower)
    expect(upper!.indices).toEqual([0, 1, 2, 3])
  })

  it("ignores spaces in subsequence queries", () => {
    const result = fuzzyMatch("mcp", "My Computer")
    expect(result).not.toBeNull()
    expect(result!.indices).toEqual([0, 3, 6])
  })

  it("scores shorter prefix matches slightly higher than longer ones", () => {
    const short = fuzzyMatch("set", "Set up")
    const long = fuzzyMatch("set", "Settings")
    expect(short!.score).toBeGreaterThan(long!.score)
  })

  it("keeps the score finite for a single character query", () => {
    const result = fuzzyMatch("a", "A")
    expect(result).not.toBeNull()
    expect(Number.isFinite(result!.score)).toBe(true)
  })
})

describe("rankFuzzy", () => {
  const items: FuzzyItem[] = [
    { id: "reset", label: "Reset", category: "Actions" },
    { id: "settings", label: "Settings", category: "Applications" },
    { id: "setup", label: "Set up", category: "Actions" },
  ]

  it("orders prefix matches before substring matches, shortest first", () => {
    const ranked = rankFuzzy("set", items)
    expect(ranked.map((result) => result.item.id)).toEqual(["setup", "settings", "reset"])
    expect(ranked[0]!.score).toBeGreaterThan(ranked[1]!.score)
    expect(ranked[1]!.score).toBeGreaterThan(ranked[2]!.score)
  })

  it("matches keywords as well as labels", () => {
    const withKeywords: FuzzyItem[] = [
      { id: "prefs", label: "Preferences", keywords: ["settings", "theme"] },
      { id: "files", label: "Files", keywords: ["documents"] },
    ]
    const ranked = rankFuzzy("settings", withKeywords)
    expect(ranked).toHaveLength(1)
    expect(ranked[0]!.item.id).toBe("prefs")
    expect(ranked[0]!.indices.length).toBe("settings".length)
  })

  it("prefers the best-scoring candidate when label and keyword both match", () => {
    const withKeywords: FuzzyItem[] = [
      { id: "theme", label: "Theme", keywords: ["Settings"] },
    ]
    const ranked = rankFuzzy("settings", withKeywords)
    expect(ranked).toHaveLength(1)
    expect(ranked[0]!.indices).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })

  it("returns every item alphabetically for an empty query", () => {
    const ranked = rankFuzzy("", items)
    expect(ranked.map((result) => result.item.label)).toEqual(["Reset", "Set up", "Settings"])
  })

  it("returns an empty list when nothing matches or there are no items", () => {
    expect(rankFuzzy("zzz", items)).toEqual([])
    expect(rankFuzzy("set", [])).toEqual([])
  })

  it("preserves item identity", () => {
    const ranked = rankFuzzy("set", items)
    expect(ranked[0]!.item).toBe(items[2])
  })
})
