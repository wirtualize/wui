# AGENTS.md — engineering rules for Wirtualize WUI

This file is persistent guidance for every human or AI contributor. Read it with
`DESIGN.md` before changing code.

## Source of truth

1. `DESIGN.md` is the authoritative visual and interaction specification. Do not
   edit it to accommodate an implementation.
2. `tokens/wui.tokens.json` is the canonical DTCG token source. `DESIGN.md` and the
   token source must stay in lockstep; `pnpm validate:tokens` enforces this.
3. Generated files are never edited by hand:
   - `packages/ui/src/styles/tokens.generated.css`
   - `packages/core/src/tokens.generated.ts`
   Regenerate with `pnpm build:tokens`.
4. `ARCHITECTURE.md`, `INTERACTIONS.md`, `QUALITY.md`, `ROADMAP.md` and `STATUS.md`
   record decisions. Update them when a decision changes.

## Design governance

- Canonical tokens, typography/spacing scales, surface hierarchy, motion
  conventions and visual baselines require lead review.
- Use semantic utilities (`bg-surface-container`, `text-on-surface`,
  `border-outline-variant`). Raw hex/rgb values, arbitrary palette utilities and
  `transition-all` are rejected by `pnpm validate:design`.
- Keep translucent glass for desktop chrome (Tier 2) and ephemeral overlays
  (Tier 3). Application interiors are crisp and near-opaque (Tier 1).
- Numeric readouts use `tabular-nums` (`.tabular` / `text-mono-*`).
- Every action has a visible alternative; shortcuts are preferences, not
  guarantees.
- Accessibility (WCAG 2.2 AA) is a release gate, not polish.

## Package boundaries

- `@wirtualize/wui-core`: no React, DOM, CSS or host integration.
- `@wirtualize/wui`: React components; no required desktop provider.
- `@wirtualize/wui-desktop`: optional shell; depends on UI and core.
- Dependency direction never reverses. No mandatory document-level side effects.

## Working agreement

- Inspect existing changes before editing; preserve unrelated work.
- Small, atomic commits with descriptive messages.
- Run `pnpm validate` before integrating shared changes. Run the relevant
  Playwright checks for interaction/visual work.
- Do not weaken tests, skip checks or update visual baselines to hide regressions.
- Never commit credentials or force-push shared branches.
- Document blockers in `STATUS.md` and continue with independent work.

## Delegation

Subagents receive: objective, relevant `DESIGN.md` sections, owned files,
constraints, acceptance criteria, validation commands and deliverables. Do not
assign overlapping files concurrently. Independent review is required for
consequential visual or interaction changes; subjective model ratings never
override failed mandatory gates.
