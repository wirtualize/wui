/**
 * Fuzzy matching for the command launcher. Deterministic, dependency-free and
 * tuned for application names and command labels.
 */
export interface FuzzyResult {
  score: number
  indices: number[]
}

export const fuzzyMatch = (query: string, target: string): FuzzyResult | null => {
  const needle = query.trim().toLowerCase()
  const haystack = target.toLowerCase()
  if (!needle) return { score: 1, indices: [] }
  if (needle.length > haystack.length) return null

  // Exact prefix and substring matches win outright.
  const direct = haystack.indexOf(needle)
  if (direct !== -1) {
    const wordBoundary = direct === 0 || /[\s\-_/.]/.test(haystack[direct - 1] ?? "")
    return {
      score: 1000 + (wordBoundary ? 200 : 0) - direct - haystack.length * 0.1,
      indices: Array.from({ length: needle.length }, (_, index) => direct + index),
    }
  }

  const indices: number[] = []
  let position = 0
  let score = 0
  let previous = -2
  for (const character of needle) {
    if (character === " ") continue
    const found = haystack.indexOf(character, position)
    if (found === -1) return null
    indices.push(found)
    score += 10
    if (found === previous + 1) score += 18
    if (found === 0) score += 24
    else if (/[\s\-_/.]/.test(haystack[found - 1] ?? "")) score += 14
    if (/[A-Z]/.test(target[found] ?? "")) score += 6
    previous = found
    position = found + 1
  }
  score -= (haystack.length - needle.length) * 0.08
  return { score, indices }
}

export interface FuzzyItem {
  id: string
  label: string
  keywords?: string[]
  category?: string
  description?: string
}

export interface FuzzyRanked<T extends FuzzyItem> {
  item: T
  score: number
  indices: number[]
}

export const rankFuzzy = <T extends FuzzyItem>(query: string, items: T[]): FuzzyRanked<T>[] => {
  const results: FuzzyRanked<T>[] = []
  for (const item of items) {
    const candidates = [item.label, ...(item.keywords ?? [])]
    let best: FuzzyResult | null = null
    for (const candidate of candidates) {
      const match = fuzzyMatch(query, candidate)
      if (match && (!best || match.score > best.score)) best = match
    }
    if (best) results.push({ item, score: best.score, indices: best.indices })
  }
  return results.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
}
