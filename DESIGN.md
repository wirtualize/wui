---
name: "Wirtualize WUI"
description: "A React-first, desktop web UI design language with framework-independent tokens built on shadcn/ui, blending UmbrelOS warmth, Linear precision, Raycast speed, and modular Linux windowing."
---

## Overview

**Wirtualize WUI** is a **React-first** desktop UI component library built on `shadcn/ui` and Radix primitives, backed by **framework-independent design tokens** (CSS custom properties + W3C DTCG-compatible definitions) and **headless state-management primitives** (windowing, focus routing, snap geometry, and keyboard dispatch) where practical. It powers **Wirtualize Webtop** while remaining strictly independent of WebMachine, Webtop, wland, or any host operating system.

WUI is designed to feel like a genuine next-generation desktop environment native to the web—never a generic SaaS dashboard or a literal clone of macOS, Windows, or GNOME.

### Design Influence & Synthesis

WUI distills specific structural and interaction principles from its reference systems rather than copying their chrome:

- **UmbrelOS (30% — Personality & Desktop Warmth):** Approachable desktop spatiality, expressive wallpaper integration, generous rounded window/dock geometry, rich layered translucency on desktop chrome, and cohesive first-party system apps.
- **Linear (20% — App Interiors & Precision):** Crisp, uncluttered application interiors, restrained color usage, 1px hairline separators, disciplined information density, and optical alignment.
- **macOS (15% — Desktop Conventions):** Natural floating window management, magnetic dock indicators, unified window titlebars, frosted chrome, and predictable contextual menus.
- **Raycast (10% — Speed & Keyboard Ergonomics):** Keyboard-first command palette, instant fuzzy search, contextual action bars, and tactile micro-interactions.
- **GNOME / Libadwaita (10% — Adaptive Simplicity):** Responsive container-aware layouts, progressive disclosure in settings, and unified application header bars.
- **COSMIC / Hyprland (10% — Windowing & Motion):** Fluid, interruptible spring-inspired window motion, configurable gaps, workspace switching, and optional automatic tiling.
- **Windows 11, shadcn/ui & Geist (5% — Multitasking & Craft):** Practical snap-layout zones, window hover previews, developer-owned composable primitives, and refined `Geist` typography.

### Mandatory Rules vs. Customizable Defaults

| Category | Mandatory Rules (Invariants) | Customizable Defaults (Themeable via Tokens) |
| :--- | :--- | :--- |
| **Color & Contrast** | Normal text `>= 4.5:1`; large text (`>= 24 CSS px` regular or `>= 18.67 CSS px` bold) `>= 3.0:1`. Essential non-text icons, control boundaries and state indicators `>= 3.0:1` against adjacent colors; purely decorative elements and genuinely inactive controls are exempt. Both `light` and `dark` modes are first-class. | Accent hue (`primary`, `tertiary`), wallpaper tinting, and semantic container saturation. |
| **Surfaces & Effects** | Desktop chrome (dock, panel, command bar, popovers) adapts cleanly across `Rich`, `Balanced`, and `Performance` profiles while preserving identical geometry and meeting the same contrast requirements. | Effects profile (`rich` default), blur radius (`12px–28px`), and wallpaper bleed intensity. |
| **Typography & Icons** | Tabular numerals (`tabular-nums`) for all metrics, clocks, and shortcuts. Minimum body/label size `12px`; `display`/`headline` > `32px` must have `-mobile` tokens. Uniform icon stroke weight per screen. | Display/body font families (defaulting to `Red Hat Text`, `Geist`, `Geist Mono`), icon adapter (`Material Symbols` / `Lucide`), and density mode. |
| **Geometry & Borders** | Concentric corner radii: `innerRadius = max(4px, outerRadius - padding)` for padded controls (`0px` for flush edges). `1px` structural hairlines (`1.5px` in High-Contrast mode; `2px` focus rings). | Base radius scale (`rounded-DEFAULT: 10px`, window `rounded-xl: 18px`). |
| **Motion** | Interruptible transitions. Standard UI state changes animate `transform` and `opacity` only; direct pointer drag/resize updates frame geometry without `transition-all`. Full `prefers-reduced-motion` support. | Spring curve tension, window gap size, and dock hover scale. |

---

## Colors

WUI treats **Light** and **Dark** themes with equal priority, adapting seamlessly to system preferences or user-selected workspace themes. Neutral surfaces use a refined cool-graphite slate in dark mode (`#0B0E15` to `#202634`) and crisp alabaster in light mode (`#FAF9FF` to `#DDE2F5`) so expressive wallpapers and media content never clash with UI chrome.

- **Primary (`#515D8C` light / `#BCC5EE` dark):** Focused window accents, primary CTAs, active dock indicators, and keyboard selection highlights.
- **Secondary (`#5A5E72` light / `#C2C5DD` dark):** Subtle tonal pills, secondary actions, and inactive workspace badges.
- **Tertiary (`#006592` light / `#61C2FF` dark):** System telemetry, network/sync states, and hyperlinked/interactive badges.
- **Status (`success`, `warning`, `error`):** Paired with container tokens for non-intrusive inline banners, status dots, and destructive confirmations—never relying on color alone.

```yaml
colors:
  light:
    primary: "#515D8C"
    on-primary: "#FAF8FF"
    primary-container: "#BBC7FD"
    on-primary-container: "#34406D"
    secondary: "#5A5E72"
    on-secondary: "#FAF8FF"
    secondary-container: "#DEE1F9"
    on-secondary-container: "#4D5164"
    tertiary: "#006592"
    on-tertiary: "#F5F9FF"
    tertiary-container: "#34B5FA"
    on-tertiary-container: "#003047"
    error: "#B6252F"
    on-error: "#FFF7F6"
    error-container: "#FE5A5D"
    on-error-container: "#60000D"
    background: "#FAF9FF"
    on-background: "#2D3241"
    surface: "#FAF9FF"
    surface-dim: "#D4D9ED"
    surface-bright: "#FAF9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F3FF"
    surface-container: "#EAEDFD"
    surface-container-high: "#E4E8F8"
    surface-container-highest: "#DDE2F5"
    on-surface: "#2D3241"
    surface-variant: "#DDE2F5"
    on-surface-variant: "#595F6F"
    outline: "#757A8B"
    outline-variant: "#ACB1C4"
    inverse-surface: "#0B0E15"
    inverse-on-surface: "#9B9CA6"
    inverse-primary: "#BBC7FD"
    shadow: "#000000"
    scrim: "#000000"
    success: "#006D42"
    on-success: "#FFFFFF"
    success-container: "#8AF8B9"
    on-success-container: "#002111"
    warning: "#835500"
    on-warning: "#FFFFFF"
    warning-container: "#FFDDB4"
    on-warning-container: "#291800"
  dark:
    primary: "#BCC5EE"
    on-primary: "#363E61"
    primary-container: "#485174"
    on-primary-container: "#DDE2FF"
    secondary: "#C2C5DD"
    on-secondary: "#3B3F52"
    secondary-container: "#363B4D"
    on-secondary-container: "#BBBED5"
    tertiary: "#61C2FF"
    on-tertiary: "#003B56"
    tertiary-container: "#34B5FA"
    on-tertiary-container: "#003047"
    error: "#FF7070"
    on-error: "#490008"
    error-container: "#92011A"
    on-error-container: "#FF9996"
    background: "#0B0E15"
    on-background: "#E0E5F8"
    surface: "#0B0E15"
    surface-dim: "#0B0E15"
    surface-bright: "#262C3A"
    surface-container-lowest: "#000000"
    surface-container-low: "#10131C"
    surface-container: "#151924"
    surface-container-high: "#1B1F2B"
    surface-container-highest: "#202634"
    on-surface: "#E0E5F8"
    surface-variant: "#202634"
    on-surface-variant: "#A5ABBD"
    outline: "#707586"
    outline-variant: "#424857"
    inverse-surface: "#FAF9FF"
    inverse-on-surface: "#52555D"
    inverse-primary: "#555D82"
    shadow: "#000000"
    scrim: "#000000"
    success: "#6DDC9E"
    on-success: "#003920"
    success-container: "#005231"
    on-success-container: "#8AF8B9"
    warning: "#FFB955"
    on-warning: "#452B00"
    warning-container: "#633F00"
    on-warning-container: "#FFDDB4"
```

### Customizable Theme Architecture

Downstream applications override WUI themes by remapping CSS custom properties at `:root` or `[data-wui-theme="<id>"]` without modifying component markup:
- **Wallpaper Tinting (Optional):** Under the `Rich` effects profile, the desktop shell may extract a muted dominant hue from the active wallpaper to tint `--wui-chrome-tint` at `4%–8%` opacity on panels and docks, provided the composited foreground/background contrast remains compliant. Use a stronger surface fill or opaque fallback when necessary.
- **High-Contrast Mode:** Escalates structural `outline-variant` borders to `1.5px` `outline`, disables translucent surface bleed, and ensures `>= 7:1` contrast on primary text. It overrides visual-effects profiles and respects OS/browser forced-colors preferences.
- **Decorative vs. Functional Borders:** Use `outline-variant` only for decorative dividers, hairlines and non-essential outlines. Use `outline` for input boundaries, control outlines or other boundaries needed to identify a control or state. Verify `>= 3.0:1` against the actual adjacent surface; strengthen the token or use an accessible alternative when a custom theme, opacity or surface combination fails. Never treat a decorative border as the sole focus indicator.

---

## Typography

WUI pairs **Red Hat Text** for expressive geometric titles and desktop headers, **Geist** for crisp, Linear-grade application interiors and dense controls, and **Geist Mono** for keyboard shortcuts, terminal output, timestamps, and system telemetry.

- **Numerical Precision:** All numeric readouts, clocks, file sizes, and keycap hints must apply `font-variant-numeric: tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Red Hat Text"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

### Iconography Conventions

- **Icon System:** Default to **Material Symbols Outlined** (`FILL 0` at rest, `FILL 1` for active dock/nav/toggle states; `wght 400` standard, `wght 500` for `14px–16px` compact glyphs). React applications using `lucide-react` may bind Lucide via WUI's `<Icon />` adapter with `strokeWidth={1.75}` (`14px–20px`) or `strokeWidth={1.5}` (`24px+`), keeping one icon set uniform per screen.
- **Size Scale:** `14px` (inline badges, dense table cells), `16px` (buttons, menu rows, window controls), `20px` (header bar actions, sidebar items), `24px` (empty states, system tray), `36px–44px` (dock app icons).

---

## Layout & Spacing

WUI uses a **4px base grid** for all layout, control, and surface spacing. Component-internal padding is strictly separated from desktop-level gaps (window tiling gaps, dock margins, and panel offsets).

### Density Modes (`data-density="compact|comfortable|touch"`)

| Density Mode | Row / Control Height | Header Bar | Inner Gap | Body Text | Primary Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Compact** | `26px–28px` | `32px` | `4px` | `body-sm` (`12px`) | Power-user inspectors, file trees, dense tables |
| **Comfortable (Default)** | `34px–36px` | `40px` | `8px` | `body-md` (`13px`) | Standard desktop applications and settings |
| **Touch** | `44px–48px` | `48px` | `12px` | `body-lg` (`15px`) | Coarse pointers (`pointer: coarse`), tablets, handhelds |

### Adaptive Breakpoints (Container-First)

Individual application windows adapt via CSS Container Queries (`@container`) rather than viewport width alone:
- **Compact (`< 520px`):** Single-pane stack; sidebars collapse into a slide-over drawer or bottom sheet.
- **Medium (`520px – 899px`):** Collapsible `220px` sidebar + primary content pane.
- **Expanded (`>= 900px`):** Persistent sidebar + main canvas + optional `280px–320px` inspector pane.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  window-gap: 8px
  panel-height: 32px
  dock-margin: 12px
  page-margin: 20px
```

---

## Elevation & Depth

WUI balances **Rich Layered Glass** on desktop chrome with **Crisp Tonal Layers** inside application windows so text and controls remain effortless to read.

### Surface Hierarchy (4 Tiers)

1. **Tier 0 — Desktop Wallpaper & Workspace Canvas:** Full-bleed expressive wallpaper with subtle vignette; hosts desktop icons/widgets.
2. **Tier 1 — Application Window Interiors:** Crisp, near-opaque surfaces (`surface-container-low` for sidebars, `surface` / `surface-container-lowest` for primary content) separated by `1px` `outline-variant` hairlines at `50%–70%` opacity.
3. **Tier 2 — Desktop Chrome (Dock, Top Panel, Window Header Bars):** Frosted glass (`72%–82%` surface opacity), `1px` top/outer specular highlight (`rgba(255,255,255,0.12)` dark / `rgba(255,255,255,0.65)` light), and diffused ambient shadow.
4. **Tier 3 — Ephemeral Overlays (Command Palette, Context Menus, System Tray Popovers, Modals):** High-isolation glass (`86%` surface opacity), crisp `1px` border, and deep ambient elevation (`0 20px 48px -12px rgba(0,0,0,0.45)` in dark mode).

### Visual-Effects Profiles (`data-wui-effects="rich|balanced|performance"`)

All three profiles preserve **identical geometry, corner radii, spacing, and structural border widths**. Only visual effects and transition timing change; contrast and interaction semantics remain invariant:

| Profile | Backdrop Blur | Wallpaper Tinting | Shadows & Speculars | Motion |
| :--- | :--- | :--- | :--- | :--- |
| **Rich (Default)** | `blur(20px) saturate(160%)` (Tier 2), `blur(28px) saturate(180%)` (Tier 3) | Enabled (`4%–8%` chrome tint) | Multi-layer ambient + specular edge | Full spring-weighted curves |
| **Balanced** | `blur(12px) saturate(120%)` | Disabled | Single-layer soft ambient shadow | Standard `180ms–240ms` easing |
| **Performance** | Disabled (`0px`, fully opaque `100%` surface fills) | Disabled | `1px` border + flat `2px` drop shadow | `0ms–100ms` instant transitions |

Performance mode disables wallpaper bleed, specular effects and backdrop filters on chrome and overlays; it does not apply opacity to whole component trees. Functional scrims and state indicators remain available when needed. If backdrop filtering is unsupported, fall back to opaque surfaces with equivalent contrast.

An optional `Auto` selection may be added later as a host-controlled policy that resolves to one of the three concrete profiles. Hosts such as Webtop may request a cheaper profile during demanding workloads; WUI itself must not depend on guest workload telemetry or virtualization APIs. Explicit user preferences, high-contrast mode and reduced-motion requirements take precedence. Avoid rapid profile switching by applying hysteresis if an automatic policy is implemented.

---

## Shapes

WUI uses a **concentric, approachable geometry** inspired by UmbrelOS and Libadwaita. Nested padded controls obey `innerRadius = max(4px, outerRadius - padding)`, while edge-to-edge flush panes and dividers use `0px`.

- **Windows & Dock:** `xl` (`18px`) for floating windows and the floating dock pill (`0px` when maximized).
- **Cards, Modals & Command Palette:** `lg` (`14px`) for command bars, tray popovers, and dialogs.
- **Inputs, Buttons & Menu Items:** `DEFAULT` (`10px`) or `md` (`12px`) for interactive rows and buttons; `sm` (`6px`) for keycaps, badges, and compact checkboxes; `full` (`9999px`) for status pills, avatars, and toggle switches.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 14px
  xl: 18px
  full: 9999px
```

---

## Motion & Micro-interaction

Inspired by **Hyprland** and **Raycast**, WUI motion is **fluid, spring-weighted, and immediately interruptible**. Animations never block pointer or keyboard input.

- **Micro-interactions (`state-change`):** Hover, press, and toggle feedback resolves in `100ms` using `transform` and `opacity`.
- **Direct Pointer Manipulation:** Active window dragging and edge resizing update frame geometry directly (`translate3d` / dimensions), coalescing pointer updates to animation frames with **no CSS `transition-all`**. Target the display refresh rate, including 60 Hz and 120 Hz where available, without promising zero latency or forcing a fixed update rate on slower hardware.
- **Overlays & Workspace Transitions:** Command palette and popovers enter in `180ms` (`surface-enter`) and exit in `120ms` (`surface-exit`). Programmatic window snap/minimize and workspace switches use `240ms–260ms`.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Collapses all spatial slides/scales to `0ms` or a `100ms` opacity crossfade.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  window-transition:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  workspace-switch:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

---

## Desktop Architecture, Windowing & Interaction States

### 1. Comprehensive Window States

| Window State | Visual & Structural Specification |
| :--- | :--- |
| **Focused** | Highest `z-index` in its layer; full-opacity titlebar, `1px` `outline-variant` + `1px` `primary/25` focus halo, full ambient shadow. |
| **Unfocused** | Muted titlebar text (`on-surface-variant`), muted control glyphs (the `65%` opacity treatment is permitted only when required contrast is maintained), reduced shadow spread, no primary focus halo. |
| **Maximized** | Fills workspace safe area (below `32px` top panel, above dock); outer radius `0px` (or `12px` if user enables `window-gap` margin). |
| **Minimized** | Scales toward its dock icon (`scale(0.85) -> 0`, `opacity -> 0`); remains in dock with active dot and hover preview. |
| **Snapped** | Docked to `50/50`, `66/33`, or quadrant zone with `8px` (`window-gap`) margins; exposes shared-edge resize splitter. |
| **Tiled** | Arranged by optional workspace auto-tiler (COSMIC-inspired) with uniform `8px` gaps, `12px` outer radius, and keyboard reordering. |
| **Fullscreen** | Covers the owning desktop container above panel and dock (`z-index` above chrome); reveals a floating top-edge header bar on pointer hover or keyboard/touch activation. Browser fullscreen is a separate, optional host capability. |
| **Modal** | **Window-Modal:** Dims parent window (`scrim/40`) and traps focus in sheet. **System-Modal:** Dims entire desktop (`scrim/50`) at Tier 3 elevation. |

### 2. Dock, Launcher, Panels & System Tray
- **Top Panel (`32px`):** Left: Active app menu / workspace pills (`1 · 2 · 3`). Center: Date/time (`tabular-nums`) opening Notification/Calendar popover. Right: System tray cluster (Network, Audio, Battery/Power, Effects/Theme quick-toggle).
- **Floating Dock (`56px`):** Centered bottom pill (`rounded-xl`, Tier 2 glass) holding pinned apps, running app dot indicators (`4px` pill), separator, and minimized windows/trash.
- **Command Launcher:** Centered `640px` Tier 3 glass modal with instant fuzzy search, categorized results, and dynamic `Geist Mono` shortcut keycaps.

### 3. Configurable, Browser-Aware Keyboard Shortcuts

Browsers and host operating systems can intercept keyboard chords before WUI receives them. No universal browser-safe shortcut set is guaranteed, and even preferred defaults may conflict with browser commands, keyboard layouts, assistive technologies or system shortcuts. Optional keyboard capture via `navigator.keyboard.lock()` is progressive enhancement: feature-detect it, request it only in a supported context with required user consent, handle rejection gracefully, and release it on exit. PWA installation or fullscreen alone does not guarantee that reserved system keys can be captured.

| Action | Preferred Default (Where Available) | Optional Capture Binding (Where Supported) | Visible Alternative |
| :--- | :--- | :--- | :--- |
| **Command Launcher** | `Cmd/Ctrl+K` or `Alt+Space` | `Super` / `Cmd/Ctrl+Space` | Launcher button / search field |
| **Close Active Window** | `Alt+Shift+Q` | `Cmd/Ctrl+W` or `Alt+F4` | Window close button / window menu |
| **Switch Window** | `Alt+/` | `Alt+Tab` / `Super+Tab` | Dock / task switcher |
| **Switch Workspace** | `Alt+1..9` | `Super+1..9` | Workspace switcher |
| **Snap Left / Right** | `Alt+[` / `Alt+]` | `Super+Left` / `Super+Right` | Window menu / snap controls |

All shortcuts are user-remappable via a JSON keymap. Scope dispatch to the active desktop or application; do not install global shortcut handlers merely by importing the component library. Respect text editing, contenteditable elements, IME composition, focused guest surfaces and assistive technology. Prevent default browser behavior only for a handled, explicitly enabled action. Preserve a clear way to exit fullscreen or keyboard capture, and always provide keyboard-accessible visible alternatives independent of shortcut capture. Document tested platform/browser combinations and known conflicts.

### 4. Touch, Controller & Accessibility
- **Touch:** Coarse pointers automatically engage `Touch` density (`>= 44px` hit targets) and edge-swipe workspace switching.
- **Controller / D-Pad:** Spatial focus navigation highlights elements with a `2px` `primary` focus ring (`outline-offset: 2px`) and maps `A/Confirm`, `B/Back`, `LB/RB` to workspace switching.
- **ARIA:** Windows use `role="dialog"` or `role="region"` with `aria-label`; command launcher uses `role="combobox"` + `aria-activedescendant`.

### 5. Interaction & System States
- **Loading:** Inline skeleton shimmer (`surface-container-high` -> `surface-container-highest`, static under `prefers-reduced-motion`) or `16px` spinner inside buttons (`aria-busy="true"`).
- **Error:** Inline `error-container` banner or `1px` `error` input ring + `error` helper text paired with an icon and direct recovery action.
- **Disabled:** `opacity: 0.55`, `cursor: not-allowed`, marked `aria-disabled="true"`.
- **Offline / Disconnected:** Non-blocking top-panel status pill (`warning-container` + `cloud_off` icon) and cached-state badge; never blocks local windowing.
- **Drag-and-Drop:** `2px` dashed `primary` dropzone outline + `primary-container/20` fill; dragged ghost at `0.85` opacity and `scale(1.02)`.
- **Destructive:** Resting ghost/outline or `error-container` trigger; high-impact actions (e.g., Force Quit, Delete Workspace) require confirmation with `Cancel` focused by default.

---

## Component Composition & shadcn/ui Token Mapping

WUI components are **React-first** (`React 18+`, Radix primitives, `class-variance-authority`, `cn()`), with framework-independent CSS custom properties and headless state machines.

### shadcn/ui & Tailwind Token Interoperability

| WUI Semantic Token | shadcn/ui CSS Variable | Role |
| :--- | :--- | :--- |
| `surface` / `on-surface` | `--background` / `--foreground` | Primary app canvas & default text |
| `surface-container` / `on-surface` | `--card` / `--card-foreground` | Cards, panels, and window containers |
| `surface-container-high` / `on-surface` | `--popover` / `--popover-foreground` | Menus, tray popovers, command palette |
| `primary` / `on-primary` | `--primary` / `--primary-foreground` | Primary CTAs, active indicators |
| `secondary-container` / `on-secondary-container` | `--secondary` / `--secondary-foreground` | Secondary pills & tonal buttons |
| `surface-variant` / `on-surface-variant` | `--muted` / `--muted-foreground` | Subtle tracks, secondary metadata |
| `error` / `on-error` | `--destructive` / `--destructive-foreground` | Destructive actions & error states |
| `outline-variant` | `--border` | Decorative `1px` hairlines and separators |
| `outline` | `--input` | Functional input borders and essential control boundaries (verify actual contrast) |
| `primary` | `--ring` | `2px` `focus-visible` ring |
| `rounded-DEFAULT` (`10px`) | `--radius` | Base control corner radius |

- **State Attributes:** Components expose `data-state="open|closed|active|inactive"`, `data-density="compact|comfortable|touch"`, and `data-wui-effects="rich|balanced|performance"`.
- **OS-Independent API:** Props (`title`, `windowState`, `onClose`, `workspaceId`) carry zero coupling to WebMachine, Webtop, or wland.

### Optional Desktop Layer & Package Boundaries

Desktop conventions are opt-in, not prerequisites for consuming WUI. Standalone applications must be able to use the component library without importing, initializing or bundling a desktop environment.

| Conceptual Layer | Suggested Package | Responsibility |
| :--- | :--- | :--- |
| **Core** | `@wirtualize/wui-core` | Framework-independent tokens, types and headless state primitives, with separately importable windowing logic where practical. |
| **Components** | `@wirtualize/wui` | React controls, dialogs, menus, layouts and theming; no required desktop provider or window manager. |
| **Desktop** | `@wirtualize/wui-desktop` | Opt-in desktop shell, window manager, dock, launcher, workspaces and desktop keyboard dispatch. |

Dependency direction is desktop → components/core and components → core as needed; core never imports React, desktop or host integration code. Avoid mandatory singleton state, global CSS resets, global event listeners or viewport assumptions in standalone components. Scope providers, portals, effects and shortcuts to the owning application or desktop instance. Support multiple isolated desktop instances and ordinary document layouts. Webtop-specific OS and Wayland integration belongs in Webtop, not WUI.

These package names describe intended boundaries, not a requirement to publish three packages immediately. Begin with modules or subpath exports if that is simpler; split packages when implementation and distribution needs justify it. A shadcn registry can expose customizable visual components independently of the opt-in desktop runtime.

---

## Canonical Reference Screens & Visual Acceptance Criteria

The supplied design specification identifies rendered canonical reference screens on the Stitch canvas for both **Dark** (`screens/desktop-shell-dark/DesktopShellDark.html`) and **Light** (`screens/desktop-shell-light/DesktopShellLight.html`) themes, demonstrating:
1. **Desktop Shell, Top Panel & Floating Dock** (Tier 2 glass, running indicators, `tabular-nums` clock).
2. **Focused & Unfocused Windows** (Unified `40px` header bar, Linear-grade interior, concentric radii).
3. **Command Launcher (`Cmd+K`)** (Tier 3 glass modal, fuzzy results, `Geist Mono` keycaps).
4. **System Settings & Effects/Density Controls** (Theme polarity, Density mode, and Visual-Effects profile switchers).

Export the referenced HTML screens and their assets into the repository and verify their availability before using them as visual baselines. Do not assume the references or component files are present or validated solely because they are listed here. Generate missing states or screens from the approved tokens and obtain lead-agent review before establishing baselines.

### Visual Acceptance Criteria
- **Contrast:** Normal text clears `>= 4.5:1`; large text (`>= 24 CSS px` regular or `>= 18.67 CSS px` bold) and essential non-text UI indicators/boundaries clear `>= 3.0:1` against the actual adjacent colors. Apply these requirements across both themes and all three effects profiles, including bright, dark and high-variation wallpapers, focus/hover states and customized themes. Decorative elements and genuinely inactive controls are exempt. Automated checks must be supplemented with manual or composited-pixel checks for transparent surfaces.
- **Geometry:** Nested padded controls obey `innerRadius = max(4px, outerRadius - padding)`; maximized windows clear outer radius cleanly.
- **Alignment:** Icons, labels, and `tabular-nums` columns align to the `4px` grid with zero clipping or unintended wrap.

---

## Governance, Testing & Enforcement

- **Lead-Agent Review Gate (Mandatory):** Autonomous implementation agents **must not** alter `DESIGN.md` tokens, `tailwind.config.js`, or canonical visual baselines independently. All token or baseline changes require explicit **Lead-Agent Review & Approval**.
- **Automated Token Enforcement:** CI lint rules (ESLint / Stylelint) reject raw styling literals and off-grid spacing in component styles, except documented structural values and approved token definitions. The design validator (`validate-design-md`, to be implemented if not present) must pass on every `DESIGN.md` edit. Do not weaken checks to accommodate regressions.
- **Visual Regression Testing:** Automated screenshot diffs across **Light/Dark × Comfortable/Compact/Touch × Rich/Balanced/Performance** (18 combinations per canonical scenario). Include representative container sizes, high-contrast and reduced-motion states, and light/dark/high-variation wallpapers for translucent surfaces. Use a smaller smoke matrix on PRs if needed for cost, with the full matrix required before release and for changes to shared tokens or effects. Freeze browser, fonts, viewport, device pixel ratio, data and animation state for deterministic captures.
- **Accessibility Testing:** Automated `axe-core` WCAG AA checks + keyboard-only navigation and `prefers-reduced-motion` smoke tests on every PR.
- **Performance Budgets:** On the agreed 60 Hz reference setup, target sustained 60 FPS and p95 frame intervals `<= 16.7ms` during window drag/resize (allow a documented timer-resolution tolerance); p95 command launcher input-to-first-actionable-render latency `< 50ms` (not the full entrance animation); and zero unexpected layout shifts during ordinary UI transitions. Intentional window geometry changes and user-initiated layout changes are not regressions by themselves. Track dropped frames and p99 frame intervals alongside these targets.

### Reproducible Performance Protocol

- **Reference hardware:** Before establishing baselines, select and record one real, representative desktop/laptop machine (CPU, GPU, RAM, OS, power mode and display refresh rate). Use the same machine or a documented equivalent for regression comparisons. Record lower-end hardware separately when available. No specific reference device has been selected by this specification.
- **Environment:** Record exact browser and build versions, hardware acceleration status, viewport (default benchmark: `1440 × 900` CSS px), device pixel ratio (default `1`), refresh rate (default `60 Hz`), theme, density and effects profile. Use a production build, foreground tab, loaded fonts, a fixed wallpaper and seeded fixture data. Keep background workloads and power settings stable.
- **Scenarios:** Run drag and resize traces with 1, 5 and 20 open windows, using the same representative file-list and settings fixtures; include overlap and one continuously updating surface. Benchmark launcher activation against a fixed 1,000-item searchable dataset and verify that the result is actionable. Run all three effects profiles; report any separate guest-load tests as an integration scenario, not a WUI baseline.
- **Sampling:** Warm up each scenario, then run at least 10 repeated trials (20 for short launcher latency trials), with fixed 5-second drag/resize traces. Report sample count, median, p95 and p99 where the sample size supports them, frame pacing, dropped-frame proportion and any unexpected layout shifts. Document measurement method and timer limitations. Do not claim meaningful tail precision from too few samples.
- **Regression policy:** Compare candidates only against matching baselines. Investigate reproducible regressions and record raw measurements; never update budgets or baselines merely to pass a test. Use serialized runs for performance-sensitive comparisons. Headless or software-rendered CI can check functionality but cannot establish hardware-accelerated performance claims.
- **Delivery:** Store benchmark commands, fixtures, configuration and results in version control. These scenarios and targets are initial engineering defaults, not measured claims; refine them through lead-agent review once the reference machine and baseline are established.

---

## Voice & Content Strategy

- **Tone of Voice:** Calm, direct, and technically clear—never cute, robotic, or verbose. Write *"No windows open in Workspace 2"* rather than *"Oops! Looks like nothing is here yet!"*
- **Capitalisation:** **Sentence case** for all window titles, menu items, buttons, and settings labels (*"Display & appearance"*); **Title Case** only for proper application names (*"Wirtualize Files"*).
- **Action Labels:** Use specific verb-noun phrases (*"Close window"*, *"Create workspace"*, *"Apply theme"*)—never generic *"OK"* or *"Submit"*.
- **Numbers & Time:** Use `tabular-nums`, locale-aware clock (`03:45 PM`), SI units (`MB`, `GB`), and concise relative times (`2m ago`, `Just now`).

---

## Explicit Anti-Patterns (Do's & Don'ts)

| Do | Don't |
| :--- | :--- |
| **Do** reserve translucent glass for desktop chrome (dock, panel, launcher, popovers) and keep app interiors crisp and high-contrast. | **Don't** apply heavy `blur()` glassmorphism, neon glows, or gradients to every card, table row, and input field. |
| **Do** use unified `40px` header bars with integrated actions and `1px` hairline dividers. | **Don't** stack redundant titlebars + toolbars + nested SaaS dashboard cards with heavy drop shadows. |
| **Do** use configurable, browser-aware shortcuts, visible alternatives and neutral, original window controls. | **Don't** assume reserved browser or OS chords are capturable, silently hijack browser commands, or clone macOS traffic lights. |
| **Do** keep micro-interactions under `100ms` and direct drag/resize frame-accurate. | **Don't** put `transition-all` on draggable/resizable windows or add slow theatrical animations (`> 350ms`). |
| **Do** use semantic tokens (`bg-surface-container`, `text-on-surface`) and `tabular-nums`. | **Don't** invent arbitrary component hex colors, random corner radii, or bypass Lead-Agent review on token changes. |

## Components

The supplied design specification lists the following component references under `components/`. Confirm their presence and inspect them before use:
- `components/button.html`
- `components/typography.html`
- `components/card.html`
- `components/searchbar.html`
