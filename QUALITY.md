# Quality

## Mandatory gates

A change is not acceptable unless it passes:

1. Correct functionality and public API behavior.
2. No critical or serious axe-core violations on changed surfaces.
3. Mandatory `DESIGN.md` rules (contrast, geometry, typography, motion).
4. No unauthorized token or visual-baseline changes.
5. No unacceptable regression in windowing, keyboard or pointer behavior.
6. Automated tests for new logic and meaningful UI behavior.
7. No security or privacy regression, no credentials in bundles.

## Automated validation

| Command | Scope |
| --- | --- |
| `pnpm build:tokens` | Regenerate CSS/TS tokens from DTCG |
| `pnpm validate:tokens` | DTCG structure, `DESIGN.md` parity, 88 contrast checks |
| `pnpm validate:design` | Raw colors, arbitrary palette utilities, off-grid spacing, `transition-all` |
| `pnpm lint` | ESLint 10 + typescript-eslint, React hooks correctness rules |
| `pnpm typecheck` | Strict TypeScript across packages and docs |
| `pnpm test` | Vitest unit/component tests |
| `pnpm test:e2e` | Playwright: browser smoke, keyboard, axe, screenshots |
| `pnpm build` | Packages, registry, docs production build |
| `pnpm screenshots` | Deterministic canonical reference captures |

CI runs the same commands using the committed lockfile. A failing deploy is
visible as a failed workflow run; it is never silently skipped.

## Token and design enforcement

- `tokens/wui.tokens.json` and the YAML blocks in `DESIGN.md` are compared
  value-for-value. Drift fails CI.
- Every declared foreground/background pair is checked for 4.5:1 normal-text
  contrast; functional outlines against surfaces for 3:1.
- Translucent surfaces require composited-pixel checks; automated contrast on
  opaque tokens is necessary but not sufficient.
- Component source may not contain hex/rgb literals. Structural shadows and
  translucent specular layers live in token-driven CSS, not component classes.
- `transition-all` is forbidden. Direct manipulation updates geometry with no
  transition.

## Visual regression

- Canonical scenario: reference desktop at 1440×900, DPR 1, fixed fonts,
  seeded fixture data, animations settled.
- Full matrix: Light/Dark × Comfortable/Compact/Touch × Rich/Balanced/Performance
  = 18 combinations, plus high-contrast, reduced-motion and varied wallpapers.
- PRs run a smoke matrix (dark/light × rich/performance × comfortable) and the
  full matrix runs before release or on shared-token/effects changes.
- Baselines are committed only after human/lead review of actual diffs.
- Screenshots are captured through `scripts/capture-reference.mjs`; headless CI
  validates layout and regressions but makes no hardware-accelerated claims.

## Accessibility

- axe-core WCAG 2.2 AA on every documented component preview and the playground.
- Keyboard-only traversal of the desktop, launcher, menus, dialogs and file
  browser.
- `prefers-reduced-motion` and `forced-colors` smoke tests.
- Visible focus on every interactive element; 2px primary ring, 2px offset.
- Icon-only controls require an accessible label; decorative icons are hidden.
- Windows expose `role="dialog"` with accessible names; modals set `aria-modal`.
- Status is never communicated by color alone; dots are paired with text/ARIA.

## Performance protocol

- Record hardware, OS, power mode, browser/build versions, acceleration status,
  viewport (1440×900), DPR (1), refresh rate (60 Hz), theme/density/effects.
- Production build, foreground tab, loaded fonts, fixed wallpaper, seeded data.
- Drag/resize traces: 1, 5 and 20 windows, five-second traces, 10 trials warm;
  report median, p95, p99 frame interval, dropped-frame proportion and layout
  shifts. Launcher: 1,000-item dataset, 20 trials, input-to-first-actionable
  render p95 < 50 ms.
- Compare only against matching baselines. Never edit budgets to pass.
- Headless/software-rendered CI cannot establish hardware-accelerated claims.

## Reference machine

Pending owner selection. Until then, record the executing machine with every
benchmark and label results provisional. No performance claim in docs should be
presented as measured unless the raw run is committed.
