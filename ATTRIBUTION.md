# Attribution and reference provenance

## Design specification

`DESIGN.md` was supplied by the Wirtualize project owner and is the authoritative
visual and interaction specification. It synthesizes principles from UmbrelOS,
Linear, macOS, Raycast, GNOME/Libadwaita, COSMIC/Hyprland, Windows 11, shadcn/ui
and Geist. WUI does not copy the visual identity, trademarks or proprietary
assets of those projects.

## Missing canonical references

`DESIGN.md` references:

- `screens/desktop-shell-dark/DesktopShellDark.html`
- `screens/desktop-shell-light/DesktopShellLight.html`
- `components/button.html`
- `components/typography.html`
- `components/card.html`
- `components/searchbar.html`

These files were **not present** in the repository at the start of this work
(the repository contained only `DESIGN.md`, `README.md` and `assets/icon.svg`).
No external Stitch export was available. Rather than fabricate provenance, WUI
establishes **replacement references** generated from the approved tokens:

- The reference desktop is the `Desktop` implementation in
  `packages/desktop/src`, rendered by the docs playground and captured by
  `scripts/capture-reference.mjs`.
- Component references are the documented live examples in the docs component
  catalog, which render the actual public components.
- Wallpapers are generated from semantic tokens; no third-party imagery is used.

These replacements require lead/owner review before being treated as permanent
visual baselines. Until then, captures are marked “provisional reference”.

## Open-source dependencies

WUI builds on React, Radix UI primitives, Tailwind CSS, class-variance-authority,
clsx, tailwind-merge, React Router and Fontsource-distributed typefaces
(Red Hat Text, Geist, Geist Mono, Material Symbols Outlined). Their licenses are
governed by their respective packages. shadcn/ui patterns are used under the MIT
license; WUI components are independently implemented and themed.

## Typefaces

- Red Hat Text — SIL Open Font License.
- Geist and Geist Mono — SIL Open Font License.
- Material Symbols Outlined — Apache License 2.0.

Distributed via Fontsource packages and loaded from the built site, not fetched
from third-party CDNs at runtime.
