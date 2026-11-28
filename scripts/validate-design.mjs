#!/usr/bin/env node
/**
 * Design governance validation.
 *
 * Guards the invariants from DESIGN.md that are easy to erode in a large
 * component codebase:
 *  - DESIGN.md is present and declares the mandatory sections.
 *  - No raw hex/rgb colors in component source outside the token source.
 *  - No arbitrary Tailwind color utilities (bg-[#...], text-[#...]).
 *  - No `transition-all` on component source.
 *  - Canonical design docs exist.
 *
 * Structural values explicitly allowed by DESIGN.md (e.g. translucent
 * specular highlights, shadow layers) must use the DESIGN_ALLOW comment.
 */
import { readFile, readdir } from "node:fs/promises"
import { dirname, extname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const errors = []

const design = await readFile(resolve(root, "DESIGN.md"), "utf8")
for (const section of [
  "## Colors",
  "## Typography",
  "## Layout & Spacing",
  "## Elevation & Depth",
  "## Shapes",
  "## Motion & Micro-interaction",
  "## Desktop Architecture, Windowing & Interaction States",
  "## Governance, Testing & Enforcement",
]) {
  if (!design.includes(section)) errors.push(`DESIGN.md is missing required section: ${section}`)
}

for (const doc of [
  "AGENTS.md",
  "ARCHITECTURE.md",
  "INTERACTIONS.md",
  "QUALITY.md",
  "ROADMAP.md",
  "STATUS.md",
  "ATTRIBUTION.md",
]) {
  try {
    await readFile(resolve(root, doc))
  } catch {
    errors.push(`Persistent engineering document is missing: ${doc}`)
  }
}

const roots = ["packages/ui/src", "packages/desktop/src", "apps/docs/src"]
const sourceFiles = []
async function walk(directory) {
  let entries
  try {
    entries = await readdir(directory, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await walk(path)
    else if ([".ts", ".tsx", ".css"].includes(extname(entry.name))) sourceFiles.push(path)
  }
}
for (const directory of roots) await walk(resolve(root, directory))

const hex = /#[0-9a-fA-F]{3,8}\b/g
const arbitraryColor = /(?:bg|text|border|ring|fill|stroke|shadow|from|via|to)-\[(?:#|rgb|hsl|oklch)/g
for (const file of sourceFiles) {
  const relative = file.slice(root.length + 1)
  if (relative.endsWith("tokens.generated.css")) continue
  const source = await readFile(file, "utf8")
  for (const [index, line] of source.split("\n").entries()) {
    if (line.includes("DESIGN_ALLOW")) continue
    if (hex.test(line)) errors.push(`${relative}:${index + 1} raw color literal. Use a semantic token.`)
    if (arbitraryColor.test(line)) {
      errors.push(`${relative}:${index + 1} arbitrary color utility. Use a semantic token.`)
    }
    if (line.includes("transition-all")) {
      errors.push(`${relative}:${index + 1} transition-all is forbidden; animate transform/opacity.`)
    }
    if (line.includes("transition: all")) {
      errors.push(`${relative}:${index + 1} transition: all is forbidden.`)
    }
  }
}

const offGrid = /\b(?:p|m|gap|space)-\[(?:[0-9.]+)px\]/g
for (const file of sourceFiles) {
  const relative = file.slice(root.length + 1)
  const source = await readFile(file, "utf8")
  for (const [index, line] of source.split("\n").entries()) {
    if (line.includes("DESIGN_ALLOW")) continue
    if (offGrid.test(line)) {
      errors.push(`${relative}:${index + 1} off-grid arbitrary spacing. Use the 4px scale.`)
    }
  }
}

if (errors.length) {
  for (const error of errors) console.error(`error    ${error}`)
  console.error(`\nDesign validation failed with ${errors.length} error(s).`)
  process.exit(1)
}
console.log(`Design validation passed across ${sourceFiles.length} source files.`)
