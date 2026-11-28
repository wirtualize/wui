# Architecture

## Overview

WUI is a pnpm monorepo with three library layers and one documentation
application. The layers are conceptual and independently consumable; the desktop
runtime is never required to use controls or application layouts.

```
tokens/wui.tokens.json
        │  scripts/build-tokens.mjs
        ▼
@wirtualize/wui-core ──► @wirtualize/wui ──► @wirtualize/wui-desktop
        ▲                    ▲                        ▲
        └──────────── apps/docs (Vite + React Router + Tailwind v4)
```

## Packages

### `@wirtualize/wui-core`

Framework-independent TypeScript.

- `tokens.generated.ts` — typed token constants generated from DTCG.
- `geometry.ts` — rect math, resize, concentric radii, snap zones.
- `window-state.ts` — observable `DesktopStore`, windows, workspaces,
  notifications, stacking, minimize/maximize/snap/fullscreen, column tiling.
- `keymap.ts` — binding parser, platform-aware matching, scoped dispatch,
  editable-target detection.
- `fuzzy.ts` — deterministic fuzzy ranking for launchers and search.
- `persistence.ts` — session serialization, tolerant restore, storage adapters.

The core has zero runtime dependencies and no React import.

### `@wirtualize/wui`

React 19-compatible components, built on Radix primitives, CVA and Tailwind
utility classes over semantic CSS custom properties.

- `styles/tokens.generated.css` — color, typography, density, motion and effects
  variables plus `@theme inline` bridge.
- `styles.css` — shadcn token aliases, glass tiers, focus ring, icon adapter,
  motion keyframes, forced-colors behavior.
- `components/` — controls, overlays, menus, command palette, app layouts, data
  views, settings, file browsing, terminal and theme provider.
- `lib/` — `cn`, icon adapter, formatting helpers.

Components are source-distributed and tree-shakeable. No component requires a
desktop provider. Theme state is scoped by `ThemeProvider` and can coexist in
multiple instances.

### `@wirtualize/wui-desktop`

Optional desktop runtime.

- `DesktopProvider` — isolated store, app registry, appearance, persistence,
  scoped keyboard dispatch.
- `Desktop` — wallpaper, measured workspace canvas, windows, panel, dock,
  launcher, task switcher, context menu.
- `Window` — pointer-driven move/resize with rAF coalescing, snap previews,
  window states, modal parenting.
- `Dock`, `Taskbar`, `SystemPanel`, `SystemTray`, `ControlCenter`,
  `NotificationCenter`, `WorkspaceSwitcher`, `TaskSwitcher`.
- `Wallpaper` — token-derived generated wallpapers, optional host image.

All desktop state is instance-local. No singleton, no document-level reset, no
global event listener without a containment check. Keyboard shortcuts listen on
`document` but ignore events outside the owning desktop root.

## Token pipeline

`tokens/wui.tokens.json` uses W3C DTCG syntax. The generator resolves font
aliases and emits:

- `:root` light colors + typography + dimensions + motion.
- `[data-wui-theme="dark"]` / `.dark` color values.
- Density blocks for `compact`, `comfortable`, `touch`.
- Effects blocks for `rich`, `balanced`, `performance`.
- High-contrast, forced-colors and reduced-motion overrides.

`scripts/validate-tokens.mjs` checks structure, exact `DESIGN.md` parity and WCAG
contrast for 44 token pairs per theme. `scripts/validate-design.mjs` rejects raw
colors, arbitrary color utilities, off-grid spacing and `transition-all`.

## shadcn interoperability

WUI maps its semantic roles onto the standard variables (`--background`,
`--foreground`, `--card`, `--popover`, `--primary`, `--muted`, `--border`,
`--input`, `--ring`, `--radius`) while retaining `--wui-*` as the canonical
names. A shadcn component can therefore live beside a WUI component under the
same theme.

## Distribution

- `packages/ui` and `packages/desktop` build with Vite library mode.
- `apps/docs` produces static assets for GitHub Pages under `/wui/`.
- `scripts/build-registry.mjs` emits shadcn-compatible registry JSON into
  `apps/docs/public/r/` from source files and package metadata.
- Registry installation is validated in a clean consumer project.

## Decision log

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-11 | Three workspace packages, one docs app | Enforces layer direction without premature multi-repo overhead |
| 2026-11 | DTCG JSON as canonical tokens, generated CSS/TS | Single source, automated enforcement, typed downstream use |
| 2026-11 | Generated wallpapers from tokens | No binary assets, adapts to custom themes, deterministic screenshots |
| 2026-11 | Desktop store external to React | Testable headless state, multiple isolated instances |
| 2026-11 | Local window geometry during gestures | Avoids React rerenders per pointer event; commits on pointer-up |
| 2026-11 | Tailwind v4 CSS-first theme bridge | Direct `var()` mapping, no duplicate palette config |
