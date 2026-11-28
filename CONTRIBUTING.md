# Contributing to WUI

Thanks for helping build WUI. Read `DESIGN.md` and `AGENTS.md` first.

## Setup

```bash
pnpm install
pnpm dev
```

Node 22+ and pnpm 12 are required. Chromium for Playwright is preinstalled in
the reference environment; otherwise run `pnpm exec playwright install chromium`.

## Before a pull request

```bash
pnpm validate      # tokens, design governance, types, unit tests
pnpm test:e2e      # browser, keyboard and accessibility checks
pnpm build         # production packages, registry and docs
```

Visual or interaction changes need before/after screenshots (light and dark,
desktop and compact widths) and must preserve the mandatory gates in
`QUALITY.md`.

## Design changes

Do not edit canonical tokens, `tailwind` theme mappings, visual baselines or
`DESIGN.md` without lead review. If a component needs a new visual constant,
first check whether an existing semantic token expresses the role. Prefer
composition over new variants.

## Component checklist

- Controlled and uncontrolled usage where appropriate.
- Visible focus; 2px primary ring.
- Keyboard operation and visible alternatives.
- Accessible name for icon-only controls.
- Reduced-motion and forced-colors behavior.
- No raw colors, off-grid spacing or `transition-all`.
- Docs page with live example, API and accessibility notes.
- Unit/interaction test for non-trivial behavior.
