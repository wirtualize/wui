#!/usr/bin/env node
/**
 * Validates the canonical WUI token source:
 *  1. DTCG structure and theme role parity.
 *  2. Color values, typography, radii and spacing match DESIGN.md exactly.
 *  3. WCAG contrast for declared text and functional boundary pairs.
 */
import { readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import YAML from "yaml"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const tokens = JSON.parse(await readFile(resolve(root, "tokens/wui.tokens.json"), "utf8"))
const design = await readFile(resolve(root, "DESIGN.md"), "utf8")
const yamlBlocks = [...design.matchAll(/```yaml\n([\s\S]*?)```/g)].map((match) => YAML.parse(match[1]))
const [designColorsBlock, designTypographyBlock, designSpacingBlock, designRoundedBlock, designMotionBlock] =
  yamlBlocks
const designColors = designColorsBlock?.colors
const designTypography = designTypographyBlock?.typography
const designSpacing = designSpacingBlock?.spacing
const designRounded = designRoundedBlock?.rounded
const designMotion = designMotionBlock?.motion

const errors = []
const warnings = []
const fail = (message) => errors.push(message)

const normalize = (value) => String(value).trim().toLowerCase()

// 1. Structure
const lightRoles = Object.keys(tokens.color.light)
const darkRoles = Object.keys(tokens.color.dark)
if (lightRoles.join() !== darkRoles.join()) fail("Light and dark color roles differ.")
for (const role of lightRoles) {
  for (const theme of ["light", "dark"]) {
    if (!/^#[0-9a-f]{6}$/i.test(tokens.color[theme][role].$value)) {
      fail(`Color ${theme}.${role} is not a 6-digit hex value.`)
    }
  }
}

// 2. DESIGN.md parity
const compareColorSets = (label, expected, actual) => {
  if (!expected) return fail(`DESIGN.md is missing the ${label} color block.`)
  for (const [role, value] of Object.entries(expected)) {
    const token = actual[role]?.$value
    if (!token) fail(`Token color.${label}.${role} is missing.`)
    else if (normalize(token) !== normalize(value)) {
      fail(`Token color.${label}.${role} is ${token}; DESIGN.md specifies ${value}.`)
    }
  }
  for (const role of Object.keys(actual)) {
    if (!(role in expected)) fail(`Token color.${label}.${role} is not declared in DESIGN.md.`)
  }
}
compareColorSets("light", designColors?.light, tokens.color.light)
compareColorSets("dark", designColors?.dark, tokens.color.dark)

if (designTypography) {
  for (const [name, expected] of Object.entries(designTypography)) {
    const actual = tokens.typography[name]?.$value
    if (!actual) {
      fail(`Typography token ${name} is missing.`)
      continue
    }
    for (const key of ["fontFamily", "fontWeight"]) {
      if (key === "fontFamily") {
        const resolved = tokens.font[String(actual.fontFamily).replace(/[{}]/g, "").split(".")[1]]?.$value ?? actual.fontFamily
        if (!String(resolved).includes(expected.fontFamily)) {
          fail(`Typography ${name}.fontFamily differs from DESIGN.md.`)
        }
        continue
      }
      if (normalize(actual[key]) !== normalize(expected[key])) {
        fail(`Typography ${name}.${key} differs from DESIGN.md.`)
      }
    }
    for (const [key, suffix] of [
      ["fontSize", "px"],
      ["lineHeight", "px"],
      ["letterSpacing", "px"],
    ]) {
      if (Number.parseFloat(expected[key]) !== Number(actual[key])) {
        fail(`Typography ${name}.${key} differs from DESIGN.md (${expected[key]} vs ${actual[key]}${suffix}).`)
      }
    }
  }
}

if (designRounded) {
  for (const [name, value] of Object.entries(designRounded)) {
    const actual = tokens.dimension.radius[name.toLowerCase()]?.$value
    if (Number.parseFloat(value) !== actual) fail(`Radius ${name} differs from DESIGN.md.`)
  }
}

if (designSpacing) {
  const spacingMap = {
    "gutter-xs": "gutter-xs",
    "gutter-sm": "gutter-sm",
    "gutter-md": "gutter-md",
    "gutter-lg": "gutter-lg",
    "gutter-xl": "gutter-xl",
    section: "section",
    "window-gap": "window-gap",
    "panel-height": "panel-height",
    "dock-margin": "dock-margin",
    "page-margin": "page-margin",
  }
  for (const [name, tokenName] of Object.entries(spacingMap)) {
    if (Number.parseFloat(designSpacing[name]) !== tokens.dimension.space[tokenName]?.$value) {
      fail(`Spacing ${name} differs from DESIGN.md.`)
    }
  }
}

if (designMotion) {
  for (const [name, expected] of Object.entries(designMotion)) {
    if (Number.parseFloat(expected.duration) !== tokens.duration[name]?.$value) {
      fail(`Motion ${name}.duration differs from DESIGN.md.`)
    }
  }
} else {
  fail("DESIGN.md is missing the motion block.")
}

// 3. Contrast
const hexToRgb = (hex) => {
  const value = hex.replace("#", "")
  return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255)
}
const linear = (channel) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

const textPairs = [
  ["on-primary", "primary"],
  ["on-primary-container", "primary-container"],
  ["on-secondary", "secondary"],
  ["on-secondary-container", "secondary-container"],
  ["on-tertiary", "tertiary"],
  ["on-tertiary-container", "tertiary-container"],
  ["on-error", "error"],
  ["on-error-container", "error-container"],
  ["on-success", "success"],
  ["on-success-container", "success-container"],
  ["on-warning", "warning"],
  ["on-warning-container", "warning-container"],
  ["on-surface", "surface"],
  ["on-surface", "surface-container-low"],
  ["on-surface", "surface-container"],
  ["on-surface", "surface-container-high"],
  ["on-surface", "surface-container-highest"],
  ["on-surface-variant", "surface"],
  ["on-surface-variant", "surface-container-low"],
  ["on-surface-variant", "surface-container-high"],
  ["on-background", "background"],
  ["inverse-on-surface", "inverse-surface"],
]

for (const theme of ["light", "dark"]) {
  const colors = Object.fromEntries(
    Object.entries(tokens.color[theme]).map(([role, token]) => [role, token.$value]),
  )
  for (const [foreground, background] of textPairs) {
    const ratio = contrast(colors[foreground], colors[background])
    if (ratio < 4.5) {
      fail(
        `${theme}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1 (minimum 4.5:1 for normal text).`,
      )
    }
  }
  for (const background of ["surface", "surface-container-low", "surface-container-high"]) {
    const ratio = contrast(colors.outline, colors[background])
    if (ratio < 3) {
      fail(`${theme}: outline on ${background} is ${ratio.toFixed(2)}:1 (minimum 3:1 for controls).`)
    }
  }
  const primaryRing = contrast(colors.primary, colors.surface)
  if (primaryRing < 3) {
    warnings.push(`${theme}: primary focus ring on surface is only ${primaryRing.toFixed(2)}:1.`)
  }
}

for (const warning of warnings) console.warn(`warning  ${warning}`)
if (errors.length) {
  for (const error of errors) console.error(`error    ${error}`)
  console.error(`\nToken validation failed with ${errors.length} error(s).`)
  process.exit(1)
}
console.log(
  `Token validation passed: ${lightRoles.length} color roles × 2 themes, ${Object.keys(tokens.typography).length} typography tokens, ${textPairs.length * 2} contrast pairs.`,
)
