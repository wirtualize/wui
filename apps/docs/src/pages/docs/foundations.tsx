import * as React from "react"
import {
  Badge,
  Button,
  Icon,
  IconButton,
  KeyboardShortcut,
  ListView,
  Separator,
  ThemeProvider,
  cn,
  usePrefersReducedMotion,
  useWuiTheme,
  type IconName,
  type ListItem,
} from "@wirtualize/wui"
import { DEFAULT_KEYMAP, dispatchKeyEvent, formatBinding } from "@wirtualize/wui-core"
import { Callout, CodeBlock, PageHeader, SectionHeading } from "../../components/page"

/* ---------------------------------------------------------------- tokens */

const tokenGroups = [
  {
    group: "color",
    example: "--wui-surface-container-high",
    purpose: "Semantic color roles for both themes.",
  },
  {
    group: "typography",
    example: "--wui-typography-body-md",
    purpose: "Complete font shorthands plus tracking variables.",
  },
  {
    group: "dimension",
    example: "--wui-radius-md",
    purpose: "Spacing, radii, icon sizes, density heights and structural widths.",
  },
  {
    group: "duration",
    example: "--wui-duration-surface-enter",
    purpose: "State, surface, window and workspace timing.",
  },
  {
    group: "cubicBezier",
    example: "--wui-ease-window-transition",
    purpose: "Named easing curves used by the motion tokens.",
  },
]

const shadcnMapping = [
  ["surface / on-surface", "--background / --foreground", "Primary canvas and default text"],
  ["surface-container / on-surface", "--card / --card-foreground", "Cards, panels, window containers"],
  ["surface-container-high / on-surface", "--popover / --popover-foreground", "Menus, tray popovers, launcher"],
  ["primary / on-primary", "--primary / --primary-foreground", "Primary actions and active indicators"],
  ["secondary-container / on-secondary-container", "--secondary / --secondary-foreground", "Tonal pills and secondary actions"],
  ["surface-variant / on-surface-variant", "--muted / --muted-foreground", "Tracks and secondary metadata"],
  ["error / on-error", "--destructive / --destructive-foreground", "Destructive actions and errors"],
  ["outline-variant", "--border", "Decorative hairlines and separators"],
  ["outline", "--input", "Functional control boundaries"],
  ["primary", "--ring", "2px focus ring"],
  ["radius-DEFAULT (10px)", "--radius", "Base control radius"],
]

export function TokensPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Design tokens"
        description="One DTCG source generates the CSS custom properties and TypeScript constants used by every WUI layer. Generated files are never edited by hand."
        badges={
          <>
            <Badge variant="outline">W3C DTCG</Badge>
            <Badge variant="neutral">44 color roles × 2 themes</Badge>
          </>
        }
      />

      <SectionHeading
        id="source"
        title="The canonical source"
        description="tokens/wui.tokens.json is mirrored value-for-value by the YAML blocks in DESIGN.md."
      />
      <div className="docs-prose">
        <p>
          The source groups color, font, typography, dimension, duration and cubic-bezier tokens. Font
          aliases are resolved during generation so that typography tokens contain complete font
          shorthands. A change is not complete until both the token source and DESIGN.md describe the
          same value.
        </p>
      </div>
      <CodeBlock
        filename="tokens/wui.tokens.json"
        language="json"
        code={`{
  "dimension": {
    "radius": {
      "md": { "$value": 12 }
    },
    "density": {
      "comfortable": {
        "control-h": { "$value": 34 },
        "row-h": { "$value": 36 },
        "header-h": { "$value": 40 }
      }
    }
  },
  "duration": {
    "surface-enter": { "$value": 180 }
  }
}`}
      />

      <SectionHeading
        id="generated"
        title="Generated CSS and TypeScript"
        description="Two outputs, one source. Regenerate with pnpm build:tokens."
      />
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          {
            path: "packages/ui/src/styles/tokens.generated.css",
            icon: "palette" as IconName,
            body: "Root variables, light and dark blocks, density blocks, effects blocks, high contrast, forced colors and reduced motion.",
          },
          {
            path: "packages/core/src/tokens.generated.ts",
            icon: "code" as IconName,
            body: "Typed constants and the ThemeName, ColorRole, TypographyToken, DensityMode and EffectsProfile types.",
          },
        ].map((output) => (
          <div
            key={output.path}
            className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3"
          >
            <span className="flex items-center gap-2 text-label font-medium text-on-surface">
              <Icon name={output.icon} size={16} className="text-primary" />
              Generated
            </span>
            <code className="mt-2 block break-all font-mono text-[11px] text-tertiary">{output.path}</code>
            <p className="mt-1 text-body-sm text-on-surface-variant">{output.body}</p>
          </div>
        ))}
      </div>
      <Callout tone="danger" title="Never edit generated output">
        The generated files carry a header that says so. Editing them creates drift that CI cannot
        attribute: <code>validate:tokens</code> compares the DTCG source with DESIGN.md, and{" "}
        <code>build:tokens</code> overwrites the generated CSS and TypeScript.
      </Callout>

      <SectionHeading id="naming" title="Naming conventions" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Group
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Example
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Purpose
              </th>
            </tr>
          </thead>
          <tbody>
            {tokenGroups.map((entry) => (
              <tr key={entry.group} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {entry.group}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-tertiary">{entry.example}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {entry.purpose}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="docs-prose">
        <p>
          CSS names are prefixed <code>--wui-</code> and describe a role, not a value. Component code
          consumes semantic utilities that resolve to these variables: <code>bg-surface-container</code>,{" "}
          <code>text-on-surface</code>, <code>border-outline-variant</code>, <code>text-mono-md</code>{" "}
          and <code>tabular</code>. Raw palette values are rejected by <code>validate:design</code>.
        </p>
      </div>

      <SectionHeading
        id="mapping"
        title="shadcn/ui variable mapping"
        description="Standard shadcn variables are aliases over WUI roles. The --wui-* names remain canonical."
      />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                WUI role
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                shadcn variable
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Use
              </th>
            </tr>
          </thead>
          <tbody>
            {shadcnMapping.map(([wuiRole, shadcnVariable, use]) => (
              <tr key={wuiRole} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{wuiRole}</code>
                </td>
                <td className="px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-tertiary">{shadcnVariable}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading id="validate" title="Validation" />
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm build:tokens      # regenerate CSS and TypeScript
pnpm validate:tokens   # DTCG structure, DESIGN.md parity, 88 contrast checks
pnpm validate:design   # raw colors, arbitrary palette utilities, off-grid spacing`}
      />
      <div className="docs-prose">
        <p>
          <code>validate:tokens</code> checks 44 declared foreground/background pairs per theme, 88
          checks total, plus functional outlines against surfaces. Automated checks on opaque tokens do
          not prove contrast for translucent composites; those need manual or composited-pixel checks.
        </p>
      </div>

      <SectionHeading
        id="extend"
        title="Extend safely"
        description="A new token is a language change. Prefer an existing semantic role, then justify the gap."
      />
      <div className="docs-prose">
        <ol>
          <li>Check whether an existing semantic role already expresses the intent.</li>
          <li>
            Add the token to <code>tokens/wui.tokens.json</code> and the matching DESIGN.md block in the
            same change.
          </li>
          <li>Regenerate with <code>pnpm build:tokens</code>. Never patch generated output.</li>
          <li>Update the Tailwind bridge only when the token needs a utility or shadcn alias.</li>
          <li>
            Run <code>pnpm validate</code> and request lead review. Token changes require approval.
          </li>
        </ol>
      </div>
      <CodeBlock
        filename="Consumer override, not a token change"
        language="css"
        code={`/* A brand theme remaps variables. It does not edit the DTCG source. */
:root {
  --wui-primary: oklch(0.55 0.16 264);
  --wui-on-primary: oklch(0.98 0.01 264);
  --wui-primary-container: oklch(0.84 0.09 264);
  --wui-on-primary-container: oklch(0.31 0.11 264);
}`}
      />
      <Callout tone="warning" title="Contrast is part of the override">
        A remapped palette must still meet the contrast contract in both themes, on every surface it
        touches. Changing an accent without checking focus rings, active indicators and container text
        is an incomplete theme.
      </Callout>
    </>
  )
}

/* ----------------------------------------------------------------- colors */

interface RoleSwatch {
  label: string
  className: string
  token: string
  style?: React.CSSProperties
}

interface RoleGroup {
  id: string
  title: string
  description: string
  roles: RoleSwatch[]
}

const colorGroups: RoleGroup[] = [
  {
    id: "accent",
    title: "Primary, secondary and tertiary",
    description:
      "Primary carries focus and primary actions. Secondary is tonal support. Tertiary is system telemetry and interactive badges.",
    roles: [
      { label: "Primary", token: "primary / on-primary", className: "bg-primary text-on-primary" },
      {
        label: "Primary container",
        token: "primary-container",
        className: "bg-primary-container text-on-primary-container",
      },
      {
        label: "Secondary",
        token: "secondary / on-secondary",
        className: "bg-surface text-on-surface",
        style: { backgroundColor: "var(--wui-secondary)", color: "var(--wui-on-secondary)" },
      },
      {
        label: "Secondary container",
        token: "secondary-container",
        className: "bg-secondary-container text-on-secondary-container",
      },
      { label: "Tertiary", token: "tertiary / on-tertiary", className: "bg-tertiary text-on-tertiary" },
      {
        label: "Tertiary container",
        token: "tertiary-container",
        className: "bg-tertiary-container text-on-tertiary-container",
      },
    ],
  },
  {
    id: "status",
    title: "Status",
    description:
      "Status colors always pair with an icon, label or shape. Color is never the only signal.",
    roles: [
      { label: "Success", token: "success / on-success", className: "bg-success text-on-success" },
      {
        label: "Success container",
        token: "success-container",
        className: "bg-success-container text-on-success-container",
      },
      { label: "Warning", token: "warning / on-warning", className: "bg-warning text-on-warning" },
      {
        label: "Warning container",
        token: "warning-container",
        className: "bg-warning-container text-on-warning-container",
      },
      { label: "Error", token: "error / on-error", className: "bg-error text-on-error" },
      {
        label: "Error container",
        token: "error-container",
        className: "bg-error-container text-on-error-container",
      },
    ],
  },
  {
    id: "surfaces",
    title: "Surfaces and text",
    description:
      "A cool-graphite ladder in dark mode and an alabaster ladder in light mode. Application interiors use the lower steps.",
    roles: [
      { label: "Surface", token: "surface / on-surface", className: "bg-surface text-on-surface" },
      {
        label: "Surface lowest",
        token: "surface-container-lowest",
        className: "bg-surface-lowest text-on-surface",
      },
      { label: "Surface low", token: "surface-container-low", className: "bg-surface-low text-on-surface" },
      {
        label: "Surface container",
        token: "surface-container",
        className: "bg-surface-container text-on-surface",
      },
      { label: "Surface high", token: "surface-container-high", className: "bg-surface-high text-on-surface" },
      {
        label: "Surface highest",
        token: "surface-container-highest",
        className: "bg-surface-highest text-on-surface",
      },
      {
        label: "Surface variant",
        token: "surface-variant / on-surface-variant",
        className: "bg-surface-variant text-on-surface-variant",
      },
      {
        label: "Inverse surface",
        token: "inverse-surface",
        className: "bg-inverse-surface text-inverse-on-surface",
      },
    ],
  },
  {
    id: "outlines",
    title: "Outlines and boundaries",
    description:
      "outline is functional and must identify a control. outline-variant is decorative and must never be the only focus indicator. Shadow and scrim are structural tokens used by elevation and modal layers, not standalone fills.",
    roles: [
      {
        label: "Outline",
        token: "outline",
        className: "bg-surface-lowest text-on-surface border-2 border-outline",
      },
      {
        label: "Outline variant",
        token: "outline-variant",
        className: "bg-surface-lowest text-on-surface border border-outline-variant",
      },
    ],
  },
]

function SwatchGrid({ roles }: { roles: RoleSwatch[] }) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {roles.map((role) => (
        <div
          key={role.token}
          style={role.style}
          className={cn(
            "docs-swatch flex min-h-16 flex-col justify-end gap-0.5 rounded-[var(--wui-radius-sm)] p-2",
            role.className,
          )}
        >
          <span className="text-body-sm font-medium">{role.label}</span>
          <span className="truncate font-mono text-[10px]">{role.token}</span>
        </div>
      ))}
    </div>
  )
}

export function ColorsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Colors"
        description="Semantic roles, not a palette. Every foreground is paired with a container, every theme is first-class, and contrast is checked by the token validator."
        badges={
          <>
            <Badge variant="outline">44 roles × 2 themes</Badge>
            <Badge variant="neutral">88 automated checks</Badge>
          </>
        }
      />

      <SectionHeading id="contract" title="Contrast contract" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Content
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Minimum
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Normal text", "4.5:1", "Body, labels, menu items and metadata."],
              ["Large text", "3.0:1", "24px regular or 18.67px bold and above."],
              ["Essential non-text", "3.0:1", "Icons, control boundaries, state indicators."],
              ["High contrast primary text", "7:1", "DESIGN.md high-contrast mode target."],
            ].map(([content, minimum, notes]) => (
              <tr key={content} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top text-body text-on-surface">{content}</td>
                <td className="px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">{minimum}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="info" title="What the 88 checks cover">
        <p>
          The validator checks 44 declared foreground/background pairs per theme. It is a floor, not a
          complete audit: translucent chrome, custom wallpaper tints and consumer overrides need manual
          or composited-pixel verification. No claim here is a measured browser result beyond those
          token checks.
        </p>
      </Callout>

      {colorGroups.map((group) => (
        <section key={group.id} className="pt-8">
          <SectionHeading id={group.id} title={group.title} description={group.description} />
          <div className="grid gap-2 lg:grid-cols-2">
            {(["light", "dark"] as const).map((theme) => (
              <ThemeProvider
                key={theme}
                theme={theme}
                density="comfortable"
                effects="rich"
                className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface p-3"
              >
                <p className="pb-2 text-label font-medium uppercase tracking-[0.1em] text-on-surface-variant">
                  {theme}
                </p>
                <SwatchGrid roles={group.roles} />
              </ThemeProvider>
            ))}
          </div>
        </section>
      ))}

      <SectionHeading id="rules" title="Usage rules" />
      <div className="docs-prose">
        <ul>
          <li>
            Use <code>outline</code> for input and control boundaries. Use{" "}
            <code>outline-variant</code> only for decorative separators.
          </li>
          <li>
            Never communicate status with color alone. Pair banners, dots and badges with text, an icon
            or a shape.
          </li>
          <li>
            Do not paint application interiors with glass or status tint. Keep work surfaces crisp and
            near-opaque.
          </li>
          <li>
            Custom themes remap variables at a scope. They do not add raw colors to component classes.
          </li>
          <li>
            High contrast is a distinct mode: stronger structural borders, opaque chrome and higher text
            contrast. It takes precedence over effects profiles.
          </li>
        </ul>
      </div>
    </>
  )
}

/* ------------------------------------------------------------- typography */

const typeScale = [
  ["display-lg", "Red Hat Text", "40 / 44", "600", "Desktop hero titles"],
  ["display-md", "Red Hat Text", "34 / 38", "600", "Page titles"],
  ["headline-lg", "Red Hat Text", "24 / 30", "600", "Section titles"],
  ["headline-md", "Red Hat Text", "18 / 24", "600", "Dialog and panel titles"],
  ["title-lg", "Geist", "15 / 20", "600", "Window and card titles"],
  ["title-md", "Geist", "14 / 20", "500", "Dense titles"],
  ["title-sm", "Geist", "13 / 18", "500", "Compact titles"],
  ["body-lg", "Geist", "15 / 22", "400", "Long-form reading"],
  ["body-md", "Geist", "13 / 20", "400", "Default application body"],
  ["body-sm", "Geist", "12 / 16", "400", "Metadata and helpers"],
  ["label-lg", "Geist", "13 / 16", "500", "Touch labels"],
  ["label-md", "Geist", "12 / 16", "500", "Default labels"],
  ["label-sm", "Geist", "12 / 16", "500", "Compact labels"],
  ["mono-md", "Geist Mono", "13 / 18", "400", "Code and telemetry"],
  ["mono-sm", "Geist Mono", "12 / 16", "500", "Keycaps and timestamps"],
]

export function TypographyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Typography"
        description="Red Hat Text gives desktop headers their voice. Geist carries dense application interiors. Geist Mono handles shortcuts, telemetry and numeric readouts."
        badges={<Badge variant="outline">17 typography tokens</Badge>}
      />

      <SectionHeading id="families" title="Families and roles" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Family
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Variable
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Role
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Red Hat Text", "--wui-font-display", "Display and headline roles. Desktop headers, hero titles, dialogs."],
              ["Geist", "--wui-font-sans", "Application interiors, controls, labels and body copy."],
              ["Geist Mono", "--wui-font-mono", "Shortcuts, code, timestamps, file sizes and system telemetry."],
            ].map(([family, variable, role]) => (
              <tr key={family} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top text-body text-on-surface">{family}</td>
                <td className="px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-tertiary">{variable}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="warning" title="WUI does not ship font files">
        The host application must load Red Hat Text, Geist and Geist Mono, and the Material Symbols
        Outlined icon font when using the default icon set. The documentation site uses Fontsource
        packages. Without them, the token fallbacks resolve to system families and the intended
        proportions change.
      </Callout>

      <SectionHeading id="specimens" title="Live specimens" />
      <div className="flex flex-col gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
        <p className="text-display-lg text-on-surface">Display large</p>
        <p className="text-display-md text-on-surface">Display medium</p>
        <p className="text-headline-lg text-on-surface">Headline large</p>
        <p className="text-headline-md text-on-surface">Headline medium</p>
        <p className="text-title-lg text-on-surface">Title large</p>
        <p className="text-title text-on-surface">Title (density-aware)</p>
        <p className="text-body-lg text-on-surface-variant">
          Body large. The quick brown fox jumps over the lazy dog while a desktop stays readable.
        </p>
        <p className="text-body text-on-surface-variant">
          Body (density-aware). Application interiors favour a compact but calm reading rhythm.
        </p>
        <p className="text-body-sm text-on-surface-variant">Body small. Metadata, helper text and status detail.</p>
        <p className="text-label font-medium text-on-surface-variant">Label. Sentence case, specific verbs.</p>
        <p className="text-mono-md text-on-surface">mono-md  const windowId = store.openWindow(spec)</p>
        <p className="text-mono-sm text-tertiary">mono-sm  Ctrl+K · 03:45 PM · 12.4 MB</p>
      </div>

      <SectionHeading id="scale" title="Type scale" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Token
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Family
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Size / line
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Weight
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Use
              </th>
            </tr>
          </thead>
          <tbody>
            {typeScale.map(([token, family, size, weight, use]) => (
              <tr key={token} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{token}</code>
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {family}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {size}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-on-surface-variant tabular">
                  {weight}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading id="numerals" title="Tabular numerals" />
      <div className="docs-prose">
        <p>
          Every numeric readout, clock, file size, metric and keycap hint uses{" "}
          <code>font-variant-numeric: tabular-nums</code>. The <code>tabular</code> utility and the mono
          utilities apply it. Proportional numerals cause columns to shift as values change.
        </p>
      </div>
      <div className="my-4 grid gap-2 sm:grid-cols-2">
        <div className="rounded-[var(--wui-radius-md)] border border-success/30 bg-success-container/15 p-3">
          <p className="pb-1 text-label font-medium text-on-surface">Tabular</p>
          <div className="font-mono text-mono-md text-on-surface tabular">
            <p>1,204 files · 12.4 MB</p>
            <p>1,999 files · 98.2 MB</p>
            <p>03:45 PM · 09:05 AM</p>
          </div>
        </div>
        <div className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3">
          <p className="pb-1 text-label font-medium text-on-surface">Why it matters</p>
          <p className="text-body-sm text-on-surface-variant">
            In a file list, a clock or a pricing table, changing digits must not move the decimal point
            or the column edge. Tabular figures keep comparison stable.
          </p>
        </div>
      </div>

      <SectionHeading id="mobile" title="Mobile display tokens" />
      <div className="docs-prose">
        <p>
          Display tokens above 32px have mobile counterparts: <code>display-lg-mobile</code> (32/36) and{" "}
          <code>display-md-mobile</code> (28/32). Use them when a page title would otherwise wrap or
          crowd a narrow container. Body and label sizes already bottom out at 12px.
        </p>
      </div>
      <CodeBlock
        filename="Typography variables"
        language="css"
        code={`.page-title {
  font: var(--wui-typography-display-md);
  letter-spacing: var(--wui-typography-display-md-tracking);
}

@media (max-width: 640px) {
  .page-title {
    font: var(--wui-typography-display-md-mobile);
    letter-spacing: var(--wui-typography-display-md-mobile-tracking);
  }
}

.metric {
  font: var(--wui-typography-mono-md);
  font-variant-numeric: tabular-nums;
}`}
      />
    </>
  )
}

/* ----------------------------------------------------------- iconography */

function SquareGlyph({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string
  "aria-hidden"?: boolean
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={ariaHidden}
    >
      <rect x="3" y="3" width="14" height="14" rx="3" />
      <path d="M7 10h6M10 7v6" />
    </svg>
  )
}

const iconSizes = [14, 16, 20, 24, 32, 40, 44] as const

export function IconographyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Iconography"
        description="Material Symbols Outlined is the default set. The Icon adapter can bind Lucide or another component set without changing call sites. One set per screen."
        badges={<Badge variant="outline">Material Symbols</Badge>}
      />

      <SectionHeading id="default" title="Material Symbols" />
      <div className="docs-prose">
        <p>
          The default is Material Symbols Outlined with <code>FILL 0</code> at rest and{" "}
          <code>FILL 1</code> for active dock, navigation and toggle states. Standard weight is 400;
          compact glyphs at 14–16px use weight 500 in the design specification. The icon font is loaded
          by the host, not by WUI.
        </p>
      </div>
      <Callout tone="info" title="What the adapter exposes today">
        <code>Icon</code> exposes the Material Symbols name, the FILL axis, a size scale and an
        accessible label. The current icon CSS fixes the variable weight at 400; per-glyph weight is a
        design-spec target, not an adapter prop. A component set such as Lucide brings its own stroke
        configuration.
      </Callout>
      <div className="my-4 flex flex-wrap items-center gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
        <span className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container px-2.5 py-1.5 text-body-sm text-on-surface">
          <Icon name="folder" size={20} /> Rest
        </span>
        <span className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] bg-primary-container px-2.5 py-1.5 text-body-sm text-on-primary-container">
          <Icon name="folder" size={20} filled /> Active (FILL 1)
        </span>
        <span className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container px-2.5 py-1.5 text-body-sm text-on-surface">
          <Icon name="settings" size={16} /> Compact 16
        </span>
        <span className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container px-2.5 py-1.5 text-body-sm text-on-surface">
          <Icon name="search" size={24} /> Header 24
        </span>
      </div>

      <SectionHeading id="sizes" title="Size scale" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Size
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Typical use
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["14px", "Inline badges, dense table cells, breadcrumb separators"],
              ["16px", "Buttons, menu rows, window controls"],
              ["20px", "Header bar actions, sidebar navigation"],
              ["24px", "Empty states, system tray, launcher search"],
              ["36–44px", "Dock app icons and application tiles"],
            ].map(([size, use]) => (
              <tr key={size} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {size}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="my-4 flex flex-wrap items-end gap-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
        {iconSizes.map((size) => (
          <span key={size} className="flex flex-col items-center gap-1 text-on-surface-variant">
            <Icon name="widgets" size={size} />
            <span className="font-mono text-[10px] tabular">{size}</span>
          </span>
        ))}
      </div>

      <SectionHeading id="adapter" title="Binding another icon set" />
      <div className="docs-prose">
        <p>
          The adapter accepts either a Material Symbols name or a React component. A component set keeps
          its own stroke width; uniform stroke weight is the rule, not a specific library. Do not mix two
          sets in one screen.
        </p>
      </div>
      <div className="my-4 flex flex-wrap items-center gap-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4 text-on-surface">
        <span className="flex items-center gap-2 text-body-sm">
          <Icon source={{ type: "component", Component: SquareGlyph }} size={20} />
          Component adapter
        </span>
        <span className="flex items-center gap-2 text-body-sm">
          <Icon
            source={{ type: "component", Component: SquareGlyph }}
            size={20}
            label="Add panel"
            className="text-primary"
          />
          Accessible label
        </span>
        <Icon name="check_circle" size={20} className="text-success" />
      </div>
      <CodeBlock
        filename="Lucide adapter"
        language="tsx"
        code={`import { Folder, Search, Settings } from "lucide-react"
import { Icon } from "@wirtualize/wui"

<Icon source={{ type: "component", Component: Folder }} size={20} />
<Icon source={{ type: "component", Component: Search }} size={20} label="Search" />
<Icon source={{ type: "component", Component: Settings }} size={20} />`}
      />
      <div className="docs-prose">
        <p>
          Use <code>{"strokeWidth={1.75}"}</code> for 14–20px glyphs and{" "}
          <code>{"strokeWidth={1.5}"}</code> for 24px and above when a component set exposes the
          stroke. Material Symbols uses the FILL axis instead.
        </p>
      </div>

      <SectionHeading id="a11y" title="Accessibility" />
      <div className="docs-prose">
        <ul>
          <li>
            Icon-only controls require a text label: use <code>IconButton</code> with its required{" "}
            <code>label</code> prop, or pass <code>label</code> to <code>Icon</code>.
          </li>
          <li>
            Decorative icons are hidden from assistive technology by default. Do not label an icon that
            merely repeats adjacent text.
          </li>
          <li>Do not use color or fill alone to indicate state; pair the glyph with text or ARIA state.</li>
          <li>Keep tap targets at least 44px in Touch density even when the glyph is 20px.</li>
        </ul>
      </div>
    </>
  )
}

/* --------------------------------------------------------------- density */

const densityRows: ListItem[] = [
  { id: "design", title: "Design", subtitle: "Folder", icon: "folder", meta: "12" },
  { id: "tokens", title: "tokens.json", subtitle: "JSON", icon: "data_object", meta: "8 KB" },
  { id: "window", title: "window.tsx", subtitle: "TypeScript", icon: "code", meta: "24 KB" },
]

function DensityCard({
  density,
  title,
  description,
}: {
  density: "compact" | "comfortable" | "touch"
  title: string
  description: string
}) {
  const { resolvedTheme, effects } = useWuiTheme()
  return (
    <ThemeProvider
      theme={resolvedTheme}
      effects={effects}
      density={density}
      className="flex flex-col gap-2 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-title text-on-surface">{title}</h3>
        <Badge variant="outline" size="sm">
          {density}
        </Badge>
      </div>
      <p className="text-body-sm text-on-surface-variant">{description}</p>
      <Button icon="add" className="w-full">
        New window
      </Button>
      <ListView items={densityRows} selectedId="design" label={`${title} rows`} />
      <p className="text-body-sm text-on-surface-variant tabular">
        control <span className="text-on-surface">var(--wui-control-h)</span>
      </p>
    </ThemeProvider>
  )
}

export function DensityPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Density"
        description="Compact, Comfortable and Touch are token modes, not separate component trees. Heights, row rhythm and density-aware body text change together."
        badges={<Badge variant="outline">data-density</Badge>}
      />

      <SectionHeading id="modes" title="Three modes" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Mode
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Control
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Row
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Header
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Body
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Use
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["compact", "26px", "28px", "32px", "body-sm (12px)", "Inspectors, file trees, dense tables"],
              ["comfortable", "34px", "36px", "40px", "body-md (13px)", "Default desktop applications and settings"],
              ["touch", "44px", "48px", "48px", "body-lg (15px)", "Coarse pointers, tablets, handhelds"],
            ].map(([mode, control, row, header, body, use]) => (
              <tr key={mode} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{mode}</td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {control}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {row}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {header}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {body}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 grid gap-2 lg:grid-cols-3">
        <DensityCard density="compact" title="Compact" description="Data-heavy inspectors and file trees." />
        <DensityCard
          density="comfortable"
          title="Comfortable"
          description="The default for desktop applications."
        />
        <DensityCard density="touch" title="Touch" description="Coarse pointers and handheld widths." />
      </div>

      <SectionHeading id="attribute" title="The attribute" />
      <div className="docs-prose">
        <p>
          Density is applied with <code>data-density="compact|comfortable|touch"</code> on a scope.{" "}
          <code>ThemeProvider</code> sets the attribute from its <code>density</code> prop. Any nested
          provider can choose a different mode. Do not mix modes inside one surface; a toolbar and its
          list should share a rhythm.
        </p>
      </div>
      <CodeBlock
        filename="Scoped density"
        language="tsx"
        code={`<ThemeProvider density="compact">
  <Inspector />
</ThemeProvider>

<ThemeProvider density="touch">
  <TabletShell />
</ThemeProvider>`}
      />
      <CodeBlock
        filename="Density variables"
        language="css"
        code={`[data-density="compact"] {
  --wui-control-h: 26px;
  --wui-row-h: 28px;
  --wui-header-h: 32px;
  --wui-density-gap: 4px;
  --wui-type-body: var(--wui-typography-body-sm);
}

[data-density="touch"] {
  --wui-control-h: 44px;
  --wui-row-h: 48px;
  --wui-header-h: 48px;
  --wui-density-gap: 12px;
  --wui-type-body: var(--wui-typography-body-lg);
}`}
      />

      <SectionHeading id="containers" title="Density is not a container query" />
      <div className="docs-prose">
        <p>
          Layout adapts to the window through container queries: below 520px sidebars hide, and the
          inspector appears only at 900px and above. Density is a user or host preference and stays
          independent from container width. A narrow window does not automatically become Touch
          density.
        </p>
      </div>

      <SectionHeading id="coarse" title="Coarse pointers" />
      <div className="docs-prose">
        <p>
          Touch density targets 44px and above. Automatic coarse-pointer detection at the host boundary
          is planned; today the host maps the media query to the density prop. Keep the mapping manual
          but explicit, and let the user override it.
        </p>
      </div>
      <CodeBlock
        filename="Host density mapping"
        language="tsx"
        code={`const [density, setDensity] = React.useState<"comfortable" | "touch">("comfortable")

React.useEffect(() => {
  const query = window.matchMedia("(pointer: coarse)")
  const update = () => setDensity(query.matches ? "touch" : "comfortable")
  update()
  query.addEventListener("change", update)
  return () => query.removeEventListener("change", update)
}, [])

<ThemeProvider density={density}>{children}</ThemeProvider>`}
      />
      <Callout tone="warning" title="Compact is not a touch mode">
        A 26px control is appropriate for a mouse-driven inspector, not a handheld. Do not shrink hit
        targets to fit more rows on a coarse pointer.
      </Callout>
    </>
  )
}

/* --------------------------------------------------------------- effects */

const effectsRows = [
  [
    "Rich (default)",
    "blur(20px) saturate(160%) chrome; blur(28px) saturate(180%) overlays",
    "Enabled (4–8% target)",
    "Multi-layer ambient + specular edge",
    "Full spring-weighted curves",
  ],
  [
    "Balanced",
    "blur(12px) saturate(120%)",
    "Disabled",
    "Single-layer soft ambient shadow",
    "Standard 180–240ms easing",
  ],
  [
    "Performance",
    "Disabled: 0px, fully opaque fills",
    "Disabled",
    "1px border + flat 2px drop shadow",
    "0–100ms instant transitions",
  ],
]

function EffectsCard({
  profile,
  title,
  description,
}: {
  profile: "rich" | "balanced" | "performance"
  title: string
  description: string
}) {
  const { resolvedTheme, density } = useWuiTheme()
  return (
    <ThemeProvider
      theme={resolvedTheme}
      density={density}
      effects={profile}
      className="relative overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60"
    >
      <div className="docs-hero-glow pointer-events-none absolute inset-0" />
      <div className="relative flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-title text-on-surface">{title}</span>
          <Badge variant="outline" size="sm">
            {profile}
          </Badge>
        </div>
        <p className="text-body-sm text-on-surface-variant">{description}</p>
        <div className="wui-chrome flex items-center gap-2 rounded-[var(--wui-radius-md)] p-2 text-on-surface">
          <Icon name="apps" size={18} />
          <span className="text-body-sm">Dock chrome</span>
        </div>
        <div className="wui-glass flex items-center gap-2 rounded-[var(--wui-radius-md)] p-2 text-on-surface">
          <Icon name="search" size={16} />
          <span className="text-body-sm">Command overlay</span>
        </div>
      </div>
    </ThemeProvider>
  )
}

export function EffectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Visual effects"
        description="Rich, Balanced and Performance change blur, tint, shadow and timing. Geometry, radii, spacing and border widths never change."
        badges={<Badge variant="outline">data-wui-effects</Badge>}
      />

      <SectionHeading id="profiles" title="Three profiles" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Profile
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Backdrop
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Wallpaper tint
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Shadows
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Motion
              </th>
            </tr>
          </thead>
          <tbody>
            {effectsRows.map(([profile, backdrop, tint, shadows, motion]) => (
              <tr key={profile} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {profile}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{backdrop}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{tint}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{shadows}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{motion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 grid gap-2 lg:grid-cols-3">
        <EffectsCard profile="rich" title="Rich" description="Layered glass and full motion." />
        <EffectsCard profile="balanced" title="Balanced" description="Lighter blur, standard timing." />
        <EffectsCard profile="performance" title="Performance" description="Opaque chrome, instant timing." />
      </div>

      <SectionHeading id="invariants" title="What stays identical" />
      <div className="docs-prose">
        <ul>
          <li>Corner radii, padding, spacing, window gaps and structural border widths.</li>
          <li>Contrast requirements and focus visibility across all three profiles.</li>
          <li>Interaction semantics: the same controls, keyboard paths and state indicators exist.</li>
          <li>Text, icon sizes and density rhythm. Performance mode does not shrink content.</li>
        </ul>
      </div>
      <Callout tone="info" title="Performance is not a degraded component tree">
        Performance mode disables wallpaper bleed, specular effects and backdrop filters on chrome and
        overlays. It does not apply opacity to whole component trees. Functional scrims and state
        indicators remain available. If backdrop filtering is unsupported, the fallback is an opaque
        surface with equivalent contrast.
      </Callout>

      <SectionHeading id="tokens" title="Effect variables" />
      <CodeBlock
        filename="Effects overrides"
        language="css"
        code={`[data-wui-effects="balanced"] {
  --wui-blur-chrome: 12px;
  --wui-blur-overlay: 12px;
  --wui-saturate-chrome: 120%;
  --wui-saturate-overlay: 120%;
  --wui-chrome-tint-opacity: 0;
}

[data-wui-effects="performance"] {
  --wui-blur-chrome: 0px;
  --wui-blur-overlay: 0px;
  --wui-chrome-alpha: 1;
  --wui-overlay-alpha: 1;
}`}
      />

      <SectionHeading id="performance" title="Performance guidance" />
      <div className="docs-prose">
        <p>
          A host may select a cheaper profile during demanding guest workloads, but WUI itself must not
          depend on telemetry or virtualization APIs. If an automatic policy is added, apply hysteresis
          to avoid rapid switching. Explicit user preference, high contrast and reduced motion take
          precedence over an automatic choice.
        </p>
        <ul>
          <li>Prefer Performance for software-rendered or GPU-constrained environments.</li>
          <li>Keep blur on chrome only; never add backdrop filters to every row or card.</li>
          <li>Test with a bright, a dark and a high-variation wallpaper if tinting is enabled.</li>
          <li>Verify composited text contrast when surfaces are translucent.</li>
        </ul>
      </div>

      <SectionHeading id="contrast" title="High contrast and forced colors" />
      <div className="docs-prose">
        <p>
          High contrast disables blur and transparency, strengthens structural borders to 1.5px and
          raises the text target to 7:1 for primary text. Forced colors replaces WUI chrome and glass
          with canvas colors and a canvas text border. Both override the effects profile.
        </p>
      </div>
      <CodeBlock
        filename="High contrast"
        language="tsx"
        code={`<ThemeProvider contrast="high" effects="rich">
  <App />
</ThemeProvider>`}
      />
    </>
  )
}

/* ---------------------------------------------------------------- motion */

function MotionDemo() {
  const reduced = usePrefersReducedMotion()
  const [moved, setMoved] = React.useState(false)
  return (
    <div className="my-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-title text-on-surface">Window transition</p>
          <p className="text-body-sm text-on-surface-variant">
            {reduced ? "Reduced motion detected: spatial transition disabled." : "240ms, interruptible."}
          </p>
        </div>
        <Button variant="outline" onClick={() => setMoved((current) => !current)}>
          {moved ? "Restore" : "Move window"}
        </Button>
      </div>
      <div className="relative h-20 overflow-hidden rounded-[var(--wui-radius-md)] bg-surface-container p-2">
        <div
          className={cn(
            "flex h-14 w-40 items-center gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest px-3 text-on-surface shadow-sm",
            "transition-transform",
            moved && !reduced && "translate-x-24",
          )}
          style={{
            transitionDuration: reduced ? "0ms" : "var(--wui-duration-window-transition)",
            transitionTimingFunction: "var(--wui-ease-window-transition)",
          }}
        >
          <Icon name="window" size={18} className="text-primary" />
          <span className="text-body-sm">Files</span>
        </div>
      </div>
    </div>
  )
}

export function MotionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Motion"
        description="Motion explains a change of state and then gets out of the way. It is spring-weighted, immediately interruptible and fully reduced-motion aware."
        badges={<Badge variant="outline">transform + opacity</Badge>}
      />

      <SectionHeading id="tokens" title="Durations and easings" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Token
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Duration
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Easing
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Use
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["state-change", "100ms", "cubic-bezier(0.2, 0, 0, 1)", "Hover, press, toggle feedback"],
              ["surface-enter", "180ms", "cubic-bezier(0.16, 1, 0.3, 1)", "Palette, menus, popovers"],
              ["surface-exit", "120ms", "cubic-bezier(0.3, 0, 1, 1)", "Dismissal"],
              ["window-transition", "240ms", "cubic-bezier(0.22, 1, 0.36, 1)", "Programmatic snap, minimize, maximize"],
              ["workspace-switch", "260ms", "cubic-bezier(0.22, 1, 0.36, 1)", "Workspace changes"],
            ].map(([token, duration, easing, use]) => (
              <tr key={token} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{token}</code>
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {duration}
                </td>
                <td className="px-3 py-2 align-top font-mono text-[11px] text-on-surface-variant">
                  {easing}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <MotionDemo />

      <SectionHeading id="manipulation" title="Direct manipulation" />
      <div className="docs-prose">
        <ul>
          <li>Pointer drag and edge resize use pointer capture and update geometry per animation frame.</li>
          <li>React state is updated at most once per frame; the store commits on pointer-up.</li>
          <li>Windows move with <code>translate3d</code>. No CSS transition is attached to the window during a gesture.</li>
          <li>Animations target the display refresh rate, including 120Hz where available. WUI does not promise zero latency or force a fixed rate on slower hardware.</li>
        </ul>
      </div>

      <SectionHeading id="interrupt" title="Interruptibility" />
      <div className="docs-prose">
        <p>
          A new pointer or keyboard action takes over immediately. Entrance animations never block input,
          and overlay dismissal is always available during an entrance. Spring curves are preferences,
          not a reason to make the user wait.
        </p>
      </div>

      <SectionHeading id="reduced" title="Reduced motion" />
      <div className="docs-prose">
        <p>
          Under <code>prefers-reduced-motion: reduce</code>, spatial slides and scales collapse to zero
          or a short opacity crossfade. The token layer shortens surface timing and sets window and
          workspace transitions to zero. Component CSS also disables entrance animations and dock hover
          transforms.
        </p>
      </div>
      <CodeBlock
        filename="CSS and React"
        language="tsx"
        code={`/* Prefer transform and opacity. Never animate layout for a gesture. */
.window {
  transition:
    transform var(--wui-duration-window-transition) var(--wui-ease-window-transition),
    opacity var(--wui-duration-window-transition) var(--wui-ease-window-transition);
}

@media (prefers-reduced-motion: reduce) {
  .window { transition: none; }
}`}
      />
      <CodeBlock
        filename="usePrefersReducedMotion.tsx"
        language="tsx"
        code={`import { usePrefersReducedMotion } from "@wirtualize/wui"

export function Panel({ open }: { open: boolean }) {
  const reduced = usePrefersReducedMotion()

  return (
    <div
      style={{
        transform: open || reduced ? "translateY(0)" : "translateY(8px)",
        opacity: open ? 1 : 0,
        transition: reduced
          ? "opacity 100ms linear"
          : "transform var(--wui-duration-surface-enter) var(--wui-ease-surface-enter), opacity var(--wui-duration-surface-enter) linear",
      }}
    />
  )
}`}
      />
      <Callout tone="info" title="Motion tokens are variables">
        Override <code>--wui-duration-*</code> and <code>--wui-ease-*</code> at a theme scope when a
        product needs a different rhythm. Do not override geometry tokens to fake a transition.
      </Callout>
    </>
  )
}

/* ----------------------------------------------------------- accessibility */

export function AccessibilityPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Accessibility"
        description="WCAG 2.2 AA is a release gate. Focus, keyboard paths, contrast, target size, reduced motion and forced colors are part of the component contract."
        badges={
          <>
            <Badge variant="outline">WCAG 2.2 AA</Badge>
            <Badge variant="warning">Suite in progress</Badge>
          </>
        }
      />

      <SectionHeading id="gates" title="Mandatory gates" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Gate
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Requirement
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Contrast", "4.5:1 normal text; 3:1 large text and essential non-text; 7:1 primary text in high contrast."],
              ["Focus", "Visible 2px primary ring with 2px offset on every interactive element."],
              ["Keyboard", "Every action reachable without a pointer, with a visible alternative."],
              ["Targets", "44px and above in Touch density; never shrink hit areas to fit more rows."],
              ["Motion", "prefers-reduced-motion collapses spatial movement."],
              ["Forced colors", "Chrome and overlays fall back to canvas colors and real borders."],
              ["Windows", "role=dialog or role=region with an accessible name; modals set aria-modal."],
              ["Launcher", "role=combobox with aria-activedescendant and an announced result list."],
            ].map(([gate, requirement]) => (
              <tr key={gate} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{gate}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{requirement}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading id="focus" title="Focus" />
      <div className="docs-prose">
        <p>
          Focus is always visible and never removed. Radix primitives provide focus trapping,
          restoration and dismissal for dialogs, menus, popovers, selects and toasts. Ordinary desktop
          windows are focusable surfaces but do not globally trap focus, so cross-window keyboard
          workflows remain possible.
        </p>
      </div>
      <div className="my-4 flex flex-wrap items-center gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
        <Button>Primary action</Button>
        <Button variant="outline">Secondary action</Button>
        <IconButton icon="settings" label="Open settings" variant="outline" />
        <span className="text-body-sm text-on-surface-variant">Press Tab to inspect the ring.</span>
      </div>

      <SectionHeading id="keyboard" title="Keyboard and ARIA" />
      <div className="docs-prose">
        <ul>
          <li>Inputs, textareas, selects and contenteditable surfaces are protected from unmodified desktop keys.</li>
          <li>The command launcher and dismiss actions remain available inside editable fields.</li>
          <li>Windows expose an accessible name from their title; modal windows set aria-modal and isolate the parent.</li>
          <li>Status dots and color changes are paired with text or ARIA state.</li>
          <li>Icon-only controls require a label; decorative icons are hidden.</li>
        </ul>
      </div>
      <CodeBlock
        filename="Window semantics"
        language="tsx"
        code={`<section role="dialog" aria-label="Files — Project Atlas" tabIndex={-1}>
  …
</section>

<section role="dialog" aria-label="Delete workspace?" aria-modal="true">
  …
</section>`}
      />

      <SectionHeading id="motion" title="Reduced motion and forced colors" />
      <div className="docs-prose">
        <p>
          Reduced motion is handled at the token layer, in component keyframes and in the
          <code>usePrefersReducedMotion</code> hook. Forced colors uses canvas colors, real borders and no
          backdrop filters. High contrast is a separate opt-in that strengthens borders and opacity.
        </p>
      </div>
      <CodeBlock
        filename="Forced colors contract"
        language="css"
        code={`@media (forced-colors: active) {
  .wui-chrome,
  .wui-glass {
    border: 1px solid CanvasText;
    background: Canvas;
    color: CanvasText;
    backdrop-filter: none;
    box-shadow: none;
  }
}`}
      />

      <SectionHeading id="testing" title="Testing" />
      <div className="docs-prose">
        <p>
          The Playwright suite covers documentation routes, keyboard flows, window interaction and
          axe scans of every component page and the playground, alongside 217 unit and component
          tests. The full visual-regression matrix and hardware-accelerated performance baselines
          are still pending a reference machine.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm test        # Vitest unit and component behavior
pnpm test:e2e    # Playwright: browser smoke, keyboard, axe, screenshots

# Manual pass for a new surface:
# 1. Tab through every control; verify the focus ring and order.
# 2. Operate windows, launcher, menus and dialogs without a pointer.
# 3. Enable reduced motion and forced colors in the browser.
# 4. Check both themes and all three effects profiles.`}
      />

      <SectionHeading id="limitations" title="Known limitations" />
      <div className="docs-prose">
        <ul>
          <li>Window edge resize is pointer-only. Keyboard snap, maximize and fullscreen exist; keyboard resize does not.</li>
          <li>Controller and D-pad spatial navigation are planned, not implemented.</li>
          <li>A visible snap-layout menu and shared-edge splitters between snapped windows are planned.</li>
          <li>Dock hover previews and a workspace overview are planned.</li>
          <li>Automatic coarse-pointer density detection at the host boundary is planned.</li>
          <li>Virtualized lists for 10k+ rows and a keyboard alternative for drag-and-drop files are planned.</li>
          <li>An RTL audit and logical-property cleanup are planned.</li>
        </ul>
      </div>
    </>
  )
}

/* --------------------------------------------------------------- keyboard */

function KeymapTester() {
  const [result, setResult] = React.useState("Focus this panel and press a chord.")

  return (
    <div className="my-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <p className="text-title text-on-surface">Keymap tester</p>
          <p className="text-body-sm text-on-surface-variant">
            Uses the default keymap with a Linux platform mapping for display.
          </p>
        </div>
        <Badge variant="outline">Demo scope</Badge>
      </div>
      <div
        role="group"
        aria-label="Keymap tester"
        tabIndex={0}
        onKeyDown={(event) => {
          const match = dispatchKeyEvent(event.nativeEvent, DEFAULT_KEYMAP, { platform: "linux" })
          if (!match) {
            setResult(
              `No desktop action for ${formatBinding(
                {
                  key: event.key,
                  ctrl: event.ctrlKey,
                  alt: event.altKey,
                  shift: event.shiftKey,
                  meta: event.metaKey,
                },
                "linux",
              )}`,
            )
            return
          }
          event.preventDefault()
          setResult(`${match.action} · ${formatBinding(match.binding, "linux")}`)
        }}
        className="wui-focus flex min-h-24 flex-col items-center justify-center gap-1 rounded-[var(--wui-radius-md)] border border-dashed border-outline-variant bg-surface-container/40 px-4 text-center"
      >
        <Icon name="keyboard" size={24} className="text-on-surface-variant" />
        <p className="font-mono text-mono-sm text-on-surface">{result}</p>
        <p className="text-body-sm text-on-surface-variant">
          Try Alt+Space, Alt+Enter, Alt+1 or Escape.
        </p>
      </div>
    </div>
  )
}

export function KeyboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Foundations"
        title="Keyboard shortcuts"
        description="Shortcuts are preferences, never guarantees. Browsers and operating systems can intercept chords before the page sees them, so every action keeps a visible alternative."
        badges={
          <>
            <Badge variant="outline">Remappable</Badge>
            <Badge variant="neutral">Scoped dispatch</Badge>
          </>
        }
      />

      <SectionHeading id="reality" title="Interception is part of the model" />
      <div className="docs-prose">
        <p>
          No universal browser-safe set exists. Even preferred defaults may conflict with browser
          commands, keyboard layouts, assistive technology or system shortcuts. WUI does not use{" "}
          <code>navigator.keyboard.lock()</code> by default and never claims that reserved browser
          shortcuts are capturable. A host may opt into keyboard capture as progressive enhancement, but
          it must feature-detect support, request it with user consent and release it on exit.
        </p>
        <p>
          The library does not install a global handler merely because it is imported. The desktop
          runtime listens on the document only while mounted and ignores events outside its own root.
        </p>
      </div>

      <SectionHeading id="defaults" title="Default keymap" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Action
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Default
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Visible alternative
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Command launcher", "Mod+K, Alt+Space", "Dock launcher button, panel search field"],
              ["Close window", "Alt+Shift+Q", "Window close control"],
              ["Switch window", "Alt+/", "Dock and task switcher"],
              ["Snap left / right", "Alt+[ / Alt+]", "Window menu (visible snap menu planned)"],
              ["Maximize", "Alt+Enter", "Window control, header double-click"],
              ["Fullscreen", "Alt+Shift+F", "Window menu"],
              ["Workspaces", "Alt+1 … Alt+9", "Workspace pills in the panel"],
              ["Dismiss", "Escape", "Close buttons and overlay dismissal"],
            ].map(([action, binding, alternative]) => (
              <tr key={action} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {action}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <span className="flex flex-wrap gap-1">
                    {(binding ?? "").split(", ").filter(Boolean).map((part) => (
                      <KeyboardShortcut key={part} binding={part} />
                    ))}
                  </span>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{alternative}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <KeymapTester />

      <SectionHeading id="scope" title="Scoped dispatch" />
      <div className="docs-prose">
        <p>
          Dispatch is a function call, not a global side effect. Provide the event, a keymap and options.
          The desktop runtime checks containment before calling it. Inputs, textareas, selects,
          contenteditable surfaces and textbox roles are detected as editable targets; unmodified keys
          are ignored there unless the action is explicitly allowed.
        </p>
      </div>
      <CodeBlock
        filename="Scoped listener"
        language="tsx"
        code={`import * as React from "react"
import { DEFAULT_KEYMAP, dispatchKeyEvent } from "@wirtualize/wui-core"

export function useDesktopKeys(rootRef: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      const root = rootRef.current
      if (!root || !root.contains(event.target as Node)) return

      const result = dispatchKeyEvent(event, DEFAULT_KEYMAP, {
        allowInEditable: ["command-launcher", "dismiss"],
      })
      if (!result) return

      event.preventDefault()
      runDesktopAction(result.action)
    }

    document.addEventListener("keydown", listener)
    return () => document.removeEventListener("keydown", listener)
  }, [rootRef])
}`}
      />
      <Callout tone="info" title="Editable targets">
        <p>
          <code>isEditableTarget</code> covers inputs, textareas, selects, contenteditable regions and{" "}
          <code>role="textbox"</code>. Only the launcher and dismiss actions stay active inside text
          entry by default. Do not add a desktop action to the allow-list merely because it is
          convenient.
        </p>
      </Callout>

      <SectionHeading id="remap" title="Remap an action" />
      <div className="docs-prose">
        <p>
          A keymap is a record from action id to one binding or a list of bindings. Spread the default
          keymap and replace only what you need. Persist the result as JSON if the product offers a
          shortcut editor.
        </p>
      </div>
      <CodeBlock
        filename="Custom keymap"
        language="tsx"
        code={`import { DEFAULT_KEYMAP, formatBinding, type KeymapDefinition } from "@wirtualize/wui-core"

const keymap: KeymapDefinition = {
  ...DEFAULT_KEYMAP,
  "command-launcher": ["Mod+K", "Alt+Space"],
  "close-window": ["Alt+Shift+W"],
  "snap-left": ["Alt+Shift+["],
  "snap-right": ["Alt+Shift+]"],
}

formatBinding(keymap["close-window"] as string, "linux") // "Alt+Shift+W"`}
      />
      <div className="docs-prose">
        <p>
          Bindings are parsed case-insensitively. <code>Mod</code> resolves to Command on macOS and
          Control elsewhere. <code>Alt</code>, <code>Shift</code> and <code>Ctrl</code> are explicit.
          Single-character keys are compared case-insensitively; named keys such as{" "}
          <code>Escape</code>, <code>Enter</code> and the arrow keys have aliases.
        </p>
      </div>

      <SectionHeading id="alternatives" title="Visible alternatives" />
      <div className="docs-prose">
        <ul>
          <li>Every window control is a real button with a label, not a shortcut-only affordance.</li>
          <li>Workspaces have pills; the launcher has a dock button and a panel search button.</li>
          <li>Snap has a keyboard path today and a visible snap menu is planned.</li>
          <li>Do not prevent default browser behavior unless an enabled action handled the event.</li>
          <li>Preserve a clear way to exit fullscreen or any host keyboard capture.</li>
        </ul>
      </div>
      <Callout tone="warning" title="Document the tested browsers">
        <p>
          When you add or change a binding, record the platform and browser combinations you tested and
          any known conflicts. WUI does not claim a universal shortcut set, and the documentation should
          not imply one.
        </p>
      </Callout>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="accessibility_new">
          <a href="/docs/accessibility">Accessibility</a>
        </Button>
        <Button asChild variant="ghost" icon="window">
          <a href="/docs/window-management">Window management</a>
        </Button>
      </div>
      <Separator className="my-6" />
    </>
  )
}
