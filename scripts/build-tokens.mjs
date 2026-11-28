#!/usr/bin/env node
/**
 * Generates CSS custom properties and TypeScript token constants from the
 * canonical DTCG source at tokens/wui.tokens.json.
 *
 * Outputs:
 *  - packages/ui/src/styles/tokens.generated.css
 *  - packages/core/src/tokens.generated.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const source = JSON.parse(await readFile(resolve(root, "tokens/wui.tokens.json"), "utf8"))

const kebab = (value) =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()

const assert = (condition, message) => {
  if (!condition) throw new Error(`Token generation failed: ${message}`)
}

assert(source.color?.light && source.color?.dark, "light and dark color sets are required")
assert(source.typography, "typography tokens are required")

const lightKeys = Object.keys(source.color.light).sort()
const darkKeys = Object.keys(source.color.dark).sort()
assert(
  JSON.stringify(lightKeys) === JSON.stringify(darkKeys),
  "light and dark themes must define the same color roles",
)

const resolveAlias = (value) => {
  if (typeof value !== "string") return value
  const match = value.match(/^\{(.+)\}$/)
  if (!match) return value
  const path = match[1].split(".")
  let current = source
  for (const segment of path) {
    current = current?.[segment]
    if (current === undefined) throw new Error(`Unknown token alias ${value}`)
  }
  return current.$value
}

const cssVar = (name) => `--wui-${kebab(name)}`
const px = (value) => `${value}px`
const colorDeclarations = (theme) =>
  Object.entries(theme)
    .map(([name, token]) => `  ${cssVar(name)}: ${token.$value};`)
    .join("\n")

const typographyDeclarations = Object.entries(source.typography)
  .map(([name, token]) => {
    const value = token.$value
    const family = resolveAlias(value.fontFamily)
    return [
      `  ${cssVar(`typography-${name}`)}: ${value.fontWeight} ${value.fontSize}px/${value.lineHeight}px ${family};`,
      `  ${cssVar(`typography-${name}-tracking`)}: ${value.letterSpacing}px;`,
    ].join("\n")
  })
  .join("\n")

const fontDeclarations = Object.entries(source.font)
  .map(([name, token]) => `  ${cssVar(`font-${name}`)}: ${token.$value};`)
  .join("\n")

const dimensionDeclarations = Object.entries(source.dimension)
  .flatMap(([group, tokens]) => {
    if (group === "density") return []
    // A dimension group can itself be a token, e.g. dimension.hairline.
    if (tokens.$value !== undefined && typeof tokens.$value === "number") {
      return [`  ${cssVar(group)}: ${px(tokens.$value)};`]
    }
    return Object.entries(tokens)
      .filter(([, token]) => token && typeof token.$value === "number")
      .map(([name, token]) => {
        const prefix = group === "space" ? `space-${name}` : `${group}-${name}`
        return `  ${cssVar(prefix)}: ${px(token.$value)};`
      })
  })
  .join("\n")

const motionDeclarations = [
  ...Object.entries(source.duration).map(
    ([name, token]) => `  ${cssVar(`duration-${name}`)}: ${token.$value}ms;`,
  ),
  ...Object.entries(source.cubicBezier).map(
    ([name, token]) => `  ${cssVar(`ease-${name}`)}: cubic-bezier(${token.$value.join(", ")});`,
  ),
].join("\n")

const densityBlock = (mode, values) => `[data-density="${mode}"] {
  --wui-control-h: ${px(values["control-h"].$value)};
  --wui-row-h: ${px(values["row-h"].$value)};
  --wui-header-h: ${px(values["header-h"].$value)};
  --wui-density-gap: ${px(values.gap.$value)};
}`

const css = `/*
 * WUI design tokens — GENERATED FILE, DO NOT EDIT.
 * Source: tokens/wui.tokens.json
 * Regenerate with: pnpm build:tokens
 */

:root {
${fontDeclarations}
${typographyDeclarations}
${dimensionDeclarations}
${motionDeclarations}

  /* Density: comfortable (default) */
  --wui-control-h: ${px(source.dimension.density.comfortable["control-h"].$value)};
  --wui-row-h: ${px(source.dimension.density.comfortable["row-h"].$value)};
  --wui-header-h: ${px(source.dimension.density.comfortable["header-h"].$value)};
  --wui-density-gap: ${px(source.dimension.density.comfortable.gap.$value)};

  /* Typography role aliases (density-aware) */
  --wui-type-body: var(--wui-typography-body-md);
  --wui-type-body-tracking: var(--wui-typography-body-md-tracking);
  --wui-type-label: var(--wui-typography-label-md);
  --wui-type-label-tracking: var(--wui-typography-label-md-tracking);
  --wui-type-title: var(--wui-typography-title-md);
  --wui-type-title-tracking: var(--wui-typography-title-md-tracking);
}

/* Light is the default. Explicit light scopes remain light inside dark containers. */
:root,
[data-wui-theme="light"] {
${colorDeclarations(source.color.light)}
  color-scheme: light;
}

[data-wui-theme="dark"],
.dark {
${colorDeclarations(source.color.dark)}
  color-scheme: dark;
}

[data-density="compact"] {
  --wui-control-h: ${px(source.dimension.density.compact["control-h"].$value)};
  --wui-row-h: ${px(source.dimension.density.compact["row-h"].$value)};
  --wui-header-h: ${px(source.dimension.density.compact["header-h"].$value)};
  --wui-density-gap: ${px(source.dimension.density.compact.gap.$value)};
  --wui-type-body: var(--wui-typography-body-sm);
  --wui-type-body-tracking: var(--wui-typography-body-sm-tracking);
  --wui-type-label: var(--wui-typography-label-sm);
  --wui-type-label-tracking: var(--wui-typography-label-sm-tracking);
  --wui-type-title: var(--wui-typography-title-sm);
  --wui-type-title-tracking: var(--wui-typography-title-sm-tracking);
}

[data-density="touch"] {
  --wui-control-h: ${px(source.dimension.density.touch["control-h"].$value)};
  --wui-row-h: ${px(source.dimension.density.touch["row-h"].$value)};
  --wui-header-h: ${px(source.dimension.density.touch["header-h"].$value)};
  --wui-density-gap: ${px(source.dimension.density.touch.gap.$value)};
  --wui-type-body: var(--wui-typography-body-lg);
  --wui-type-body-tracking: var(--wui-typography-body-lg-tracking);
  --wui-type-label: var(--wui-typography-label-lg);
  --wui-type-label-tracking: var(--wui-typography-label-lg-tracking);
  --wui-type-title: var(--wui-typography-title-lg);
  --wui-type-title-tracking: var(--wui-typography-title-lg-tracking);
}

/* Visual effects profiles. Geometry, radii and borders never change. */
:root {
  --wui-blur-chrome: 20px;
  --wui-blur-overlay: 28px;
  --wui-saturate-chrome: 160%;
  --wui-saturate-overlay: 180%;
  --wui-chrome-alpha: 0.78;
  --wui-overlay-alpha: 0.86;
  --wui-chrome-tint-opacity: 0.06;
  --wui-shadow-chrome: 0 1px 0 0 rgba(255, 255, 255, 0.12) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.5),
    0 2px 10px -4px rgba(0, 0, 0, 0.35);
  --wui-shadow-overlay: 0 1px 0 0 rgba(255, 255, 255, 0.1) inset, 0 20px 48px -12px rgba(0, 0, 0, 0.45),
    0 4px 14px -6px rgba(0, 0, 0, 0.3);
  --wui-shadow-window: 0 24px 64px -24px rgba(0, 0, 0, 0.55), 0 8px 24px -12px rgba(0, 0, 0, 0.35),
    0 1px 0 0 rgba(255, 255, 255, 0.08) inset;
}

[data-wui-theme="light"],
:root:not([data-wui-theme="dark"]):not(.dark) {
  --wui-chrome-alpha: 0.82;
  --wui-shadow-chrome: 0 1px 0 0 rgba(255, 255, 255, 0.65) inset, 0 12px 32px -14px rgba(45, 50, 65, 0.32),
    0 2px 10px -4px rgba(45, 50, 65, 0.16);
  --wui-shadow-overlay: 0 1px 0 0 rgba(255, 255, 255, 0.7) inset, 0 20px 48px -16px rgba(45, 50, 65, 0.3),
    0 4px 14px -8px rgba(45, 50, 65, 0.18);
  --wui-shadow-window: 0 24px 64px -28px rgba(45, 50, 65, 0.42), 0 8px 24px -14px rgba(45, 50, 65, 0.2),
    0 1px 0 0 rgba(255, 255, 255, 0.7) inset;
}

[data-wui-effects="balanced"] {
  --wui-blur-chrome: 12px;
  --wui-blur-overlay: 12px;
  --wui-saturate-chrome: 120%;
  --wui-saturate-overlay: 120%;
  --wui-chrome-tint-opacity: 0;
}

[data-wui-effects="performance"] {
  --wui-blur-chrome: 0px;
  --wui-blur-overlay: 0px;
  --wui-saturate-chrome: 100%;
  --wui-saturate-overlay: 100%;
  --wui-chrome-alpha: 1;
  --wui-overlay-alpha: 1;
  --wui-chrome-tint-opacity: 0;
  --wui-shadow-chrome: 0 2px 0 0 rgba(0, 0, 0, 0.06);
  --wui-shadow-overlay: 0 2px 0 0 rgba(0, 0, 0, 0.08);
  --wui-shadow-window: 0 2px 0 0 rgba(0, 0, 0, 0.1);
}

/* Forced colors and high contrast: opaque surfaces, no blur, stronger boundaries. */
@media (forced-colors: active) {
  :root {
    --wui-blur-chrome: 0px;
    --wui-blur-overlay: 0px;
    --wui-chrome-alpha: 1;
    --wui-overlay-alpha: 1;
    --wui-chrome-tint-opacity: 0;
  }
}

[data-contrast="high"] {
  --wui-blur-chrome: 0px;
  --wui-blur-overlay: 0px;
  --wui-chrome-alpha: 1;
  --wui-overlay-alpha: 1;
  --wui-chrome-tint-opacity: 0;
  --wui-hairline: 1.5px;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --wui-duration-state-change: 100ms;
    --wui-duration-surface-enter: 100ms;
    --wui-duration-surface-exit: 100ms;
    --wui-duration-window-transition: 0ms;
    --wui-duration-workspace-switch: 0ms;
  }
}
`

const ts = `/*
 * WUI design tokens — GENERATED FILE, DO NOT EDIT.
 * Source: tokens/wui.tokens.json
 */
export const colorTokens = ${JSON.stringify(source.color, null, 2)} as const

export const fontTokens = {
${Object.entries(source.font)
  .map(([name, token]) => `  ${JSON.stringify(name)}: ${JSON.stringify(token.$value)},`)
  .join("\n")}
} as const

export const typographyTokens = ${JSON.stringify(source.typography, null, 2)} as const

export const dimensionTokens = ${JSON.stringify(source.dimension, null, 2)} as const

export const motionTokens = {
  duration: ${JSON.stringify(source.duration, null, 2)},
  easing: ${JSON.stringify(source.cubicBezier, null, 2)},
} as const

export type ThemeName = keyof typeof colorTokens
export type ColorRole = keyof (typeof colorTokens)["light"]
export type TypographyToken = keyof typeof typographyTokens
export type DensityMode = "compact" | "comfortable" | "touch"
export type EffectsProfile = "rich" | "balanced" | "performance"
`

await mkdir(resolve(root, "packages/ui/src/styles"), { recursive: true })
await mkdir(resolve(root, "packages/core/src"), { recursive: true })
await writeFile(resolve(root, "packages/ui/src/styles/tokens.generated.css"), css)
await writeFile(resolve(root, "packages/core/src/tokens.generated.ts"), ts)
console.log("Generated design tokens → packages/ui/src/styles/tokens.generated.css")
console.log("Generated design tokens → packages/core/src/tokens.generated.ts")
