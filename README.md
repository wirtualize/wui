<img src="assets/icon.svg" width="72" height="72" alt="Wirtualize WUI icon">

# Wirtualize WUI

[![CI](https://github.com/wirtualize/wui/actions/workflows/ci.yml/badge.svg)](https://github.com/wirtualize/wui/actions/workflows/ci.yml)
[![Deploy documentation](https://github.com/wirtualize/wui/actions/workflows/deploy.yml/badge.svg)](https://github.com/wirtualize/wui/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Desktop-grade React components and an optional window manager for the web.**

WUI blends the warmth of UmbrelOS, the precision of Linear, the speed of
Raycast and the flexibility of modern Linux desktops — built on React, Radix,
Tailwind and W3C design tokens, with full shadcn/ui interoperability.

- **Design tokens** — DTCG source, generated CSS + TypeScript, light/dark,
  Compact/Comfortable/Touch density, Rich/Balanced/Performance effects.
- **Component library** — accessible controls, dialogs, menus, command palette,
  application layouts, data views, settings, file browser and terminal.
- **Optional desktop runtime** — isolated desktop instances, windows, snapping,
  tiling, workspaces, dock, launcher, notifications and session restore.
- **No host lock-in** — WUI is independent of Webtop, WebMachine and wland.
  Every operating-system surface is supplied by the host.

![WUI reference desktop](artifacts/reference/dark-comfortable-rich.png)

> Status: pre-release. Documentation and the live playground are deployed at
> [wirtualize.github.io/wui](https://wirtualize.github.io/wui/). The npm
> namespace is not published yet; see `STATUS.md`. Stable APIs are marked in the
> documentation.

## Quick start

```bash
pnpm install
pnpm dev            # documentation site with live playground
pnpm validate       # tokens, design rules, types and unit tests
pnpm build          # packages + registry + static docs
```

### Use the components

```tsx
import { Button, Input, ThemeProvider } from "@wirtualize/wui"
import "@wirtualize/wui/styles.css"

export function Example() {
  return (
    <>
      <Button icon="add">New window</Button>
      <Input placeholder="Search applications…" aria-label="Search" />
    </>
  )
}
```

Components work in any React application. Theme attributes can be scoped:

```tsx
<ThemeProvider theme="dark" density="comfortable" effects="rich">
  <App />
</ThemeProvider>
```

### Use the desktop

```tsx
import { Desktop, type DesktopApp } from "@wirtualize/wui-desktop"
import "@wirtualize/wui-desktop/styles.css"

const apps: DesktopApp[] = [{ id: "files", name: "Files", icon: "folder", component: FilesApp }]

export function Demo() {
  return (
    <div className="h-dvh">
      <Desktop apps={apps} defaultAppearance={{ wallpaper: "aurora" }} />
    </div>
  )
}
```

The desktop is opt-in. It never installs global state, resets or listeners merely
by being imported.

## Repository

| Path | Purpose |
| --- | --- |
| `packages/core` | Framework-independent tokens, geometry, window store, keymap, fuzzy search, persistence |
| `packages/ui` | React components, theme bridge, app-level primitives |
| `packages/desktop` | Optional desktop shell, window manager, dock, panel, launcher |
| `apps/docs` | Documentation, component catalog and interactive playground |
| `tokens/` | Canonical DTCG token source |
| `scripts/` | Token generation, design validation, registry, screenshots |
| `bench/` | Reproducible interaction benchmark harness and provisional results |

## Design system

`DESIGN.md` is authoritative. `tokens/wui.tokens.json` mirrors it exactly and is
validated in CI, including WCAG contrast for declared pairs. See
[ARCHITECTURE.md](ARCHITECTURE.md), [INTERACTIONS.md](INTERACTIONS.md) and
[QUALITY.md](QUALITY.md).

## Contributing

Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Run
`pnpm validate` before opening a pull request. Visual changes require screenshots
and independent review.

## License

MIT. See [LICENSE](LICENSE). Fonts and dependencies retain their own licenses;
see [ATTRIBUTION.md](ATTRIBUTION.md).
