import { Link } from "react-router-dom"
import { Badge, Button, Icon, Separator, type IconName } from "@wirtualize/wui"
import { Callout, PageHeader, SectionHeading } from "../../components/page"

const synthesis: { name: string; share: number; className: string; note: string }[] = [
  {
    name: "UmbrelOS",
    share: 30,
    className: "bg-primary",
    note: "Warm spatial desktop, wallpaper, rounded geometry, layered chrome",
  },
  {
    name: "Linear",
    share: 20,
    className: "bg-secondary-container",
    note: "Crisp interiors, hairlines, restrained color, optical density",
  },
  {
    name: "macOS",
    share: 15,
    className: "bg-tertiary",
    note: "Floating windows, dock indicators, unified titlebars, menus",
  },
  {
    name: "Raycast",
    share: 10,
    className: "bg-success",
    note: "Command palette, fuzzy search, tactile micro-interactions",
  },
  {
    name: "GNOME",
    share: 10,
    className: "bg-warning",
    note: "Container-aware layouts, progressive disclosure, header bars",
  },
  {
    name: "COSMIC / Hyprland",
    share: 10,
    className: "bg-error",
    note: "Interruptible motion, gaps, workspaces, optional tiling",
  },
  {
    name: "Windows / shadcn / Geist",
    share: 5,
    className: "bg-outline",
    note: "Snap zones, composable primitives, interface typography",
  },
]

const invariants = [
  {
    category: "Color and contrast",
    invariant:
      "Normal text at least 4.5:1. Large text at least 3.0:1. Essential icons, boundaries and state indicators at least 3.0:1. Light and dark are both first-class.",
    themeable: "Accent hue, container saturation, wallpaper tint.",
  },
  {
    category: "Surfaces and effects",
    invariant:
      "Chrome adapts across Rich, Balanced and Performance while preserving identical geometry and meeting the same contrast requirements.",
    themeable: "Effects profile, blur radius, wallpaper bleed intensity.",
  },
  {
    category: "Typography and icons",
    invariant:
      "Tabular numerals for metrics, clocks and shortcuts. Minimum body and label size 12px. Display sizes above 32px have mobile tokens. One icon set per screen.",
    themeable: "Font families, icon adapter, density mode.",
  },
  {
    category: "Geometry and borders",
    invariant:
      "Concentric radii: inner = max(4px, outer - padding), or 0 for flush edges. 1px structural hairlines; 1.5px in high contrast; 2px focus rings.",
    themeable: "Base radius scale, window radius within the reviewed scale.",
  },
  {
    category: "Motion",
    invariant:
      "Transitions are interruptible. State changes animate transform and opacity. Direct manipulation updates geometry per frame with no CSS transition on the window. Reduced motion is always supported.",
    themeable: "Spring tension, window gap, dock hover scale.",
  },
]

function SynthesisBar() {
  return (
    <figure className="my-6 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label="Design influence synthesis: UmbrelOS 30 percent, Linear 20, macOS 15, Raycast 10, GNOME 10, COSMIC and Hyprland 10, Windows and shadcn and Geist 5">
        {synthesis.map((entry) => (
          <span
            key={entry.name}
            className={entry.className}
            style={{ width: `${entry.share}%` }}
            title={`${entry.name} ${entry.share}%`}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {synthesis.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <span aria-hidden className={`size-2 shrink-0 rounded-full ${entry.className}`} />
            <span className="min-w-0">
              <span className="block truncate text-body-sm text-on-surface">{entry.name}</span>
              <span className="block font-mono text-[11px] text-on-surface-variant tabular">
                {entry.share}%
              </span>
            </span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-body-sm text-on-surface-variant">
        Synthesis weights from DESIGN.md. They express emphasis during design, not a measured
        similarity score.
      </figcaption>
    </figure>
  )
}

const tiers: {
  tier: string
  title: string
  surface: string
  description: string
  className: string
  icon: IconName
}[] = [
  {
    tier: "Tier 0",
    title: "Workspace canvas",
    surface: "Wallpaper and desktop",
    description:
      "Full-bleed wallpaper with a subtle vignette. Hosts desktop icons, widgets and guest surfaces.",
    className: "bg-surface-container",
    icon: "wallpaper",
  },
  {
    tier: "Tier 1",
    title: "Application interiors",
    surface: "surface / surface-container-low",
    description:
      "Crisp, near-opaque content. Sidebars use surface-container-low; primary content uses surface or surface-container-lowest.",
    className: "bg-surface-lowest border border-outline-variant/60",
    icon: "window",
  },
  {
    tier: "Tier 2",
    title: "Desktop chrome",
    surface: "Frosted 72–82% fill",
    description:
      "Dock, top panel and window headers. Tier 2 glass, a specular edge and a diffused ambient shadow.",
    className: "wui-chrome",
    icon: "desktop_windows",
  },
  {
    tier: "Tier 3",
    title: "Ephemeral overlays",
    surface: "High-isolation 86% fill",
    description:
      "Command palette, context menus, system tray popovers and dialogs. Deeper elevation, no application content.",
    className: "wui-glass",
    icon: "layers",
  },
]

function SurfaceTiers() {
  return (
    <figure className="relative my-6 overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 p-4">
      <div className="docs-hero-glow pointer-events-none absolute inset-0" />
      <div className="relative grid gap-2 sm:grid-cols-2">
        {tiers.map((tier) => (
          <div
            key={tier.tier}
            className={`flex min-h-28 flex-col gap-1.5 rounded-[var(--wui-radius-md)] p-3 text-on-surface ${tier.className}`}
          >
            <span className="flex items-center gap-2 text-label font-medium">
              <Icon name={tier.icon} size={16} />
              {tier.tier} · {tier.title}
            </span>
            <code className="font-mono text-[11px] opacity-80">{tier.surface}</code>
            <p className="text-body-sm opacity-80">{tier.description}</p>
          </div>
        ))}
      </div>
      <figcaption className="relative pt-3 text-body-sm text-on-surface-variant">
        Tier 2 and Tier 3 use real WUI glass classes. The same components switch to opaque fills under
        the Performance profile, high contrast and forced colors.
      </figcaption>
    </figure>
  )
}

export function DesignPhilosophyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Design"
        title="Design philosophy"
        description="WUI is a synthesis, not a skin. A small set of structural rules keeps the language coherent while themes, density and effects remain configurable."
        badges={
          <>
            <Badge variant="outline">DESIGN.md</Badge>
            <Badge variant="neutral">Invariants + defaults</Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" icon="palette">
            <Link to="/docs/colors">Explore color</Link>
          </Button>
        }
      />

      <div className="docs-prose">
        <p>
          The target is a genuine next-generation desktop environment native to the browser: warm
          enough to feel inhabited, precise enough for dense professional work, and fast enough that
          the interface never becomes the task. It is intentionally not a generic dashboard and not a
          literal clone of any operating system.
        </p>
        <p>
          WUI separates the parts that must stay identical from the parts a product may change. Geometry,
          contrast, focus behavior and motion semantics are invariants. Hue, font family, density and
          effects profile are defaults that a theme may replace.
        </p>
      </div>

      <SectionHeading
        id="synthesis"
        title="Synthesis, not imitation"
        description="What each reference system contributes. Percentages are weights, not a similarity metric."
      />
      <SynthesisBar />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Reference
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Weight
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Contribution
              </th>
            </tr>
          </thead>
          <tbody>
            {synthesis.map((entry) => (
              <tr key={entry.name} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {entry.name}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {entry.share}%
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {entry.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading
        id="invariants"
        title="Mandatory invariants and customizable defaults"
        description="A theme may change expression. It may not break access, geometry or interaction semantics."
      />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Category
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Invariant
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Themeable default
              </th>
            </tr>
          </thead>
          <tbody>
            {invariants.map((row) => (
              <tr key={row.category} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {row.category}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {row.invariant}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {row.themeable}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="warning" title="Token changes require review">
        <p>
          Canonical tokens, Tailwind theme mappings and visual baselines are lead-review territory.
          Changing them to make one component look better is not a theme; it is a language change.
          Extend through semantic roles and document why an existing role was insufficient.
        </p>
      </Callout>

      <SectionHeading
        id="surfaces"
        title="Four surface tiers"
        description="Depth is a hierarchy, not a decoration budget. Glass belongs to chrome and overlays."
      />
      <SurfaceTiers />
      <div className="docs-prose">
        <p>
          Tier 1 interiors are where work happens. They use near-opaque surfaces and 1px hairline
          separators so text and controls stay legible over any wallpaper. Tier 2 and Tier 3 may use
          backdrop blur, but only when the composited result still meets contrast requirements. Under
          the Performance profile, high contrast or forced colors, those tiers become opaque with the
          same geometry.
        </p>
      </div>

      <SectionHeading id="glass" title="Glass only on chrome" />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-[var(--wui-radius-lg)] border border-success/30 bg-success-container/20 p-4">
          <h3 className="flex items-center gap-2 text-title text-on-surface">
            <Icon name="check_circle" size={18} className="text-success" />
            Good use of glass
          </h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-body-sm text-on-surface-variant">
            <li>Dock, top panel and floating window headers.</li>
            <li>Command launcher, context menus and tray popovers.</li>
            <li>Modal sheets that temporarily isolate a task.</li>
            <li>Scrims that separate a modal from its parent.</li>
          </ul>
        </div>
        <div className="rounded-[var(--wui-radius-lg)] border border-error/30 bg-error-container/20 p-4">
          <h3 className="flex items-center gap-2 text-title text-on-surface">
            <Icon name="cancel" size={18} className="text-error" />
            Avoid
          </h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-body-sm text-on-surface-variant">
            <li>Blurred cards, table rows and form fields.</li>
            <li>Neon glows and decorative gradients behind text.</li>
            <li>Glass on glass with no opaque fallback.</li>
            <li>Translucency as the only signal for state or focus.</li>
          </ul>
        </div>
      </div>

      <SectionHeading id="motion" title="Motion principles" />
      <div className="docs-prose">
        <ul>
          <li>
            <strong>State changes resolve in 100ms.</strong> Hover, press and toggle feedback animate
            transform and opacity, not layout.
          </li>
          <li>
            <strong>Direct manipulation is frame-coalesced.</strong> Window drag and resize update the
            rendered geometry per animation frame and commit to the store on pointer-up. Dragging never
            uses a CSS transition on the window.
          </li>
          <li>
            <strong>Overlays enter in 180ms and exit in 120ms.</strong> Programmatic window and
            workspace transitions use 240–260ms. Nothing theatrical exceeds 350ms.
          </li>
          <li>
            <strong>Interruption is normal.</strong> A new pointer or keyboard action takes over
            immediately; animations never block input.
          </li>
          <li>
            <strong>Reduced motion is a first-class path.</strong> Spatial slides collapse to zero or
            a short opacity crossfade.
          </li>
        </ul>
      </div>

      <SectionHeading id="anti-patterns" title="Do and do not" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-success">
                Do
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-error">
                Do not
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Reserve translucent glass for chrome and overlays; keep app interiors crisp and high-contrast.",
                "Apply heavy blur, neon glows or gradients to every card, row and input.",
              ],
              [
                "Use unified 40px header bars with integrated actions and 1px hairline dividers.",
                "Stack redundant titlebars, toolbars and nested dashboard cards with heavy shadows.",
              ],
              [
                "Use configurable shortcuts with visible alternatives and neutral, original window controls.",
                "Assume reserved browser or OS chords are capturable or clone traffic-light controls.",
              ],
              [
                "Keep micro-interactions under 100ms and drag/resize frame-accurate.",
                "Animate every CSS property on draggable windows, or add slow theatrical transitions.",
              ],
              [
                "Use semantic tokens such as bg-surface-container, text-on-surface and tabular numerals.",
                "Invent component hex colors, random radii or bypass lead review for token changes.",
              ],
            ].map(([doText, dontText]) => (
              <tr key={doText} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top text-body-sm text-on-surface">
                  <span className="flex gap-2">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-success" />
                    {doText}
                  </span>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  <span className="flex gap-2">
                    <Icon name="close" size={16} className="mt-0.5 shrink-0 text-error" />
                    {dontText}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Separator className="my-8" />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="data_object">
          <Link to="/docs/tokens">Token architecture</Link>
        </Button>
        <Button asChild variant="ghost" icon="format_paint">
          <Link to="/docs/theming">Theming</Link>
        </Button>
        <Button asChild variant="ghost" icon="accessibility_new">
          <Link to="/docs/accessibility">Accessibility</Link>
        </Button>
      </div>
    </>
  )
}
