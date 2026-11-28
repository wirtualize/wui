import * as React from "react"
import { Link } from "react-router-dom"
import {
  Badge,
  Button,
  Icon,
  Separator,
  Switch,
  ThemeProvider,
  useWuiTheme,
} from "@wirtualize/wui"
import { Callout, CodeBlock, PageHeader, SectionHeading, StatusBadge } from "../../components/page"

const REPO_URL = "https://github.com/wirtualize/wui"

/* ----------------------------------------------------------------- theming */

function ThemeComparison() {
  return (
    <div className="my-4 grid gap-2 sm:grid-cols-2">
      {(["light", "dark"] as const).map((theme) => (
        <ThemeProvider
          key={theme}
          theme={theme}
          density="comfortable"
          effects="rich"
          className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface"
        >
          <div className="flex h-9 items-center gap-2 border-b border-outline-variant/60 bg-surface-container px-3">
            <Icon name="window" size={14} className="text-on-surface-variant" />
            <span className="text-label font-medium text-on-surface">Files</span>
            <span className="ml-auto text-[11px] capitalize text-on-surface-variant">{theme}</span>
          </div>
          <div className="flex flex-col gap-2 bg-surface-lowest p-3">
            <div className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] bg-primary-container px-2 py-1.5 text-body-sm text-on-primary-container">
              <Icon name="folder" size={16} filled /> Design
            </div>
            <div className="flex items-center gap-2 rounded-[var(--wui-radius-sm)] px-2 py-1.5 text-body-sm text-on-surface">
              <Icon name="description" size={16} className="text-on-surface-variant" /> release-notes.md
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm">Open</Button>
              <Button size="sm" variant="ghost">
                Cancel
              </Button>
            </div>
          </div>
        </ThemeProvider>
      ))}
    </div>
  )
}

function ContrastDemo() {
  const { resolvedTheme, density, effects } = useWuiTheme()
  const [high, setHigh] = React.useState(false)
  return (
    <div className="my-4 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-title text-on-surface">High contrast</p>
          <p className="text-body-sm text-on-surface-variant">
            Opaque chrome, 1.5px structural borders, stronger text target.
          </p>
        </div>
        <Switch checked={high} onCheckedChange={setHigh} aria-label="High contrast preview" />
      </div>
      <ThemeProvider
        theme={resolvedTheme}
        density={density}
        effects={effects}
        contrast={high ? "high" : "normal"}
        className="rounded-[var(--wui-radius-md)]"
      >
        <div className="docs-hero-glow relative overflow-hidden rounded-[var(--wui-radius-md)] border border-outline-variant/60 p-3">
          <div className="wui-chrome relative flex items-center gap-2 rounded-[var(--wui-radius-md)] p-2.5 text-on-surface">
            <Icon name="layers" size={18} />
            <span className="text-body-sm">
              {high ? "High contrast: opaque chrome and stronger borders" : "Normal contrast: Tier 2 glass"}
            </span>
          </div>
        </div>
      </ThemeProvider>
    </div>
  )
}

export function ThemingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Customize"
        title="Theming"
        description="Themes remap semantic variables at a scope. They do not rewrite component markup, and they do not bypass contrast, geometry or motion rules."
        badges={
          <>
            <Badge variant="outline">Scoped</Badge>
            <Badge variant="neutral">Light + dark</Badge>
          </>
        }
      />

      <SectionHeading id="provider" title="Scoped ThemeProvider" />
      <div className="docs-prose">
        <p>
          <code>ThemeProvider</code> writes <code>data-wui-theme</code>, <code>data-density</code>,{" "}
          <code>data-wui-effects</code> and <code>data-contrast</code> on a wrapper element. Portals
          inside that wrapper inherit the scope. The provider does not touch the document unless{" "}
          <code>applyToDocument</code> is set, which is intended for a single full-page application.
        </p>
      </div>
      <ThemeComparison />
      <CodeBlock
        filename="Scoped and global"
        language="tsx"
        code={`/* Scoped: safe for embeds and multiple themes on one page. */
<ThemeProvider theme="system" density="comfortable" effects="rich">
  <App />
</ThemeProvider>

/* Global: one application owns the document. */
<ThemeProvider theme="dark" density="comfortable" effects="rich" applyToDocument>
  <App />
</ThemeProvider>`}
      />
      <Callout tone="info" title="Theme values are light, dark and system">
        <code>ThemeProvider</code> resolves those three preferences today. A named brand theme is a CSS
        scope that overrides variables; the provider does not accept arbitrary theme identifiers. If you
        need <code>[data-wui-theme="brand"]</code>, set the attribute yourself and define the full role
        set for that scope.
      </Callout>

      <SectionHeading id="variables" title="Override variables" />
      <div className="docs-prose">
        <p>
          Override at <code>:root</code> for a global brand or at <code>[data-wui-theme="dark"]</code>{" "}
          for one polarity. Keep the role names intact and override the paired foreground with the
          container. A partial override that changes only the accent usually breaks focus rings,
          selected rows or container text.
        </p>
      </div>
      <CodeBlock
        filename="Brand theme"
        language="css"
        code={`:root {
  --wui-primary: oklch(0.55 0.16 264);
  --wui-on-primary: oklch(0.98 0.01 264);
  --wui-primary-container: oklch(0.84 0.09 264);
  --wui-on-primary-container: oklch(0.31 0.11 264);
}

[data-wui-theme="dark"] {
  --wui-primary: oklch(0.82 0.09 264);
  --wui-on-primary: oklch(0.3 0.08 264);
  --wui-primary-container: oklch(0.44 0.1 264);
  --wui-on-primary-container: oklch(0.9 0.05 264);
}`}
      />
      <div className="docs-prose">
        <p>
          Prefer mapping an existing role instead of inventing a parallel color system. If a product
          needs a role that does not exist, that is a token proposal, not a one-off component style.
        </p>
      </div>

      <SectionHeading id="shadcn" title="shadcn compatibility" />
      <div className="docs-prose">
        <p>
          WUI aliases standard shadcn variables over its roles, so a shadcn component can sit inside a
          WUI theme without a second theme provider. The canonical names remain{" "}
          <code>--wui-*</code>; the aliases exist for interoperability. See{" "}
          <Link to="/docs/tokens">Design tokens</Link> for the full mapping table.
        </p>
      </div>
      <CodeBlock
        filename="Mixed components"
        language="tsx"
        code={`<ThemeProvider theme="dark">
  <div className="bg-background text-foreground">
    <ShadcnCard />
    <WuiButton>Save changes</WuiButton>
  </div>
</ThemeProvider>`}
      />

      <SectionHeading id="wallpaper" title="Wallpaper tinting" />
      <div className="docs-prose">
        <p>
          Under the Rich profile, a host may extract a muted dominant hue from the wallpaper and tint{" "}
          <code>--wui-chrome-tint</code> at 4–8% opacity on panels and docks. The desktop provider maps
          the tint to <code>primary-container</code> when Rich is active and disables it otherwise.
          Tinting is optional and must preserve composited contrast; use an opaque fallback when it does
          not.
        </p>
      </div>
      <CodeBlock
        filename="Manual tint"
        language="css"
        code={`.desktop-scope {
  --wui-chrome-tint: color-mix(in srgb, var(--wui-primary-container) 6%, transparent);
}`}
      />

      <SectionHeading id="contrast" title="High contrast" />
      <ContrastDemo />
      <div className="docs-prose">
        <p>
          High contrast is not a fourth effects profile. It overrides the effects profile: no blur, no
          translucent bleed, structural borders at 1.5px and a 7:1 target for primary text. It also
          respects OS forced-colors preferences, which replace chrome with canvas colors.
        </p>
      </div>

      <SectionHeading id="rules" title="Do and do not" />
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
              ["Override semantic roles at a scope and keep the paired foreground in sync.", "Change only the accent and leave containers, rings or selected rows behind."],
              ["Check both polarities, all three effects profiles and high contrast.", "Ship a theme that only looks correct in dark mode."],
              ["Use color-mix or token aliases to derive a tint.", "Hard-code a second palette in component classes."],
              ["Keep radius, spacing, border widths and motion tokens intact.", "Stretch geometry tokens to imitate a different design language."],
              ["Test wallpaper tinting on bright and high-variation images.", "Assume blur makes text contrast safe."],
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
    </>
  )
}

/* ------------------------------------------------------------ customization */

export function CustomizationPage() {
  return (
    <>
      <PageHeader
        eyebrow="Customize"
        title="Advanced customization"
        description="WUI is source-ownable. Extend through composition and semantic tokens first; add a variant only when the component contract genuinely grows."
        badges={
          <>
            <StatusBadge status="stable" />
            <Badge variant="neutral">Composition first</Badge>
          </>
        }
      />

      <SectionHeading id="strategies" title="Choose the smallest extension" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Strategy
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Use when
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Cost
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Props", "The component already exposes the behavior or state you need.", "Lowest: no fork, no new API."],
              ["Composition", "You need a product-specific arrangement of existing primitives.", "Low: your code owns layout and copy."],
              ["New variant", "The component has a recurring semantic role that cannot be expressed by composition.", "Medium: public API, tests, docs, review."],
              ["New component", "The behavior is genuinely new, not a restyle.", "Highest: accessibility, registry, docs, tests."],
              ["Token override", "The brand changes color, type, density or effects within the existing language.", "Medium: contrast and geometry review."],
            ].map(([strategy, use, cost]) => (
              <tr key={strategy} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">{strategy}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{use}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading id="compose" title="Compose instead of forking" />
      <div className="docs-prose">
        <p>
          A settings row with a product-specific control does not need a new variant. Wrap the primitive
          and keep the accessible label, description and control slot intact. The wrapper owns product
          copy; the primitive owns layout and state.
        </p>
      </div>
      <CodeBlock
        filename="PreferencesRow.tsx"
        language="tsx"
        code={`import { SettingsRow, Switch } from "@wirtualize/wui"

export function SyncRow({
  enabled,
  onEnabledChange,
}: {
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
}) {
  return (
    <SettingsRow
      icon="sync"
      label="Sync workspace"
      description="Keep windows and workspaces available on this device."
      control={
        <Switch
          checked={enabled}
          onCheckedChange={onEnabledChange}
          aria-label="Sync workspace"
        />
      }
    />
  )
}`}
      />
      <div className="docs-prose">
        <p>
          If a wrapper needs a new visual treatment, use semantic utilities. Do not copy the primitive
          and change its colors; that creates two components with two contrast contracts.
        </p>
      </div>

      <SectionHeading id="tokens" title="Token-driven styling" />
      <div className="docs-prose">
        <ul>
          <li>
            Use semantic utilities: <code>bg-surface-container</code>, <code>text-on-surface</code>,{" "}
            <code>border-outline-variant</code>, <code>bg-primary-container</code>.
          </li>
          <li>
            Use <code>var(--wui-radius-*)</code> and the spacing scale. Do not hard-code a matching
            pixel value that will drift.
          </li>
          <li>
            Use <code>tabular</code> or a mono utility for metrics, clocks and shortcut hints.
          </li>
          <li>
            Raw hex, rgb, hsl and arbitrary palette utilities are rejected by <code>validate:design</code>.
          </li>
        </ul>
      </div>
      <CodeBlock
        filename="Semantic wrapper"
        language="tsx"
        code={`export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <span className="text-label font-medium text-on-surface-variant">{label}</span>
      <span className="text-display-md text-on-surface tabular">{value}</span>
    </div>
  )
}`}
      />

      <SectionHeading id="effects" title="Custom effects without breaking geometry" />
      <div className="docs-prose">
        <p>
          A custom effects profile may change blur, saturation, alpha and tint. It may not change
          radius, spacing, border widths, density heights or focus ring size. Keep the Performance
          fallback opaque and test contrast with real wallpapers.
        </p>
      </div>
      <CodeBlock
        filename="Brand glass"
        language="css"
        code={`[data-wui-effects="rich"] {
  --wui-blur-chrome: 22px;
  --wui-blur-overlay: 30px;
  --wui-saturate-chrome: 150%;
  --wui-saturate-overlay: 170%;
  --wui-chrome-tint-opacity: 0.05;
}

/* Geometry and semantics are deliberately untouched. */`}
      />
      <Callout tone="warning" title="Do not fork the profile names">
        Keep the three public profile names and their precedence rules. A product can tune the
        variables inside a profile; inventing a fourth profile means every consumer and every visual
        baseline needs a new branch.
      </Callout>

      <SectionHeading id="registry" title="Registry ownership and tree shaking" />
      <div className="docs-prose">
        <p>
          Registry items are copied into your repository. You own the files after installation and can
          change them without waiting for a package release. The package itself is ESM with named
          exports, and components do not share singleton state, so unused components can be dropped by
          a capable bundler. Importing the package root also loads its stylesheet; import the stylesheet
          once and keep component imports explicit.
        </p>
      </div>
      <CodeBlock
        filename="Registry install (intended URL)"
        language="bash"
        code={`# The registry site is not live yet. This is the intended URL.
pnpm dlx shadcn@latest add https://wirtualize.github.io/wui/r/settings.json`}
      />
      <div className="docs-prose">
        <p>
          See <Link to="/docs/registry">Registry</Link> for manifests, dependency rules and the clean
          consumer verification still on the roadmap.
        </p>
      </div>

      <Separator className="my-8" />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="palette">
          <Link to="/docs/theming">Theming</Link>
        </Button>
        <Button asChild variant="ghost" icon="inventory_2">
          <Link to="/docs/registry">Registry</Link>
        </Button>
      </div>
    </>
  )
}

/* --------------------------------------------------------------- registry */

const registryItems = [
  ["utils", "Class utilities", "clsx, tailwind-merge", "—"],
  ["icon", "Icon adapter", "—", "utils"],
  ["button", "Button", "class-variance-authority, radix-ui", "utils, icon"],
  ["input", "Input and fields", "radix-ui", "utils, icon, badge"],
  ["overlays", "Dialogs, sheets and popovers", "radix-ui", "utils, icon, button"],
  ["layout", "Application layout", "radix-ui", "utils, icon, badge, keymap"],
  ["settings", "Settings and property grid", "—", "utils, icon, layout"],
  ["file-browser", "File browser", "—", "utils, icon, format, input, button, layout, list-view, data-table, badge"],
  ["theme", "WUI theme and tokens", "—", "—"],
]

export function RegistryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Customize"
        title="Registry"
        description="A shadcn-compatible registry generated from WUI source. Components are copied into the consumer repository, with imports rewritten to local aliases."
        badges={
          <>
            <Badge variant="outline">shadcn registry</Badge>
            <Badge variant="warning" dot>
              Deployment pending
            </Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" icon="open_in_new">
            <a href={`${REPO_URL}/blob/main/registry/registry.config.json`} target="_blank" rel="noreferrer">
              registry.config.json
            </a>
          </Button>
        }
      />

      <Callout tone="warning" title="The registry URL is intended, not live">
        <p>
          The intended base is <code>https://wirtualize.github.io/wui/r/</code>. GitHub Pages is not
          deployed: the repository is private and private-repository Pages requires an eligible plan or
          a public repository. The generator produces registry JSON locally, but the hosted URLs do not
          resolve today. Clean-consumer installation is still on the roadmap.
        </p>
      </Callout>

      <SectionHeading id="install" title="Install an item" />
      <div className="docs-prose">
        <p>
          The shadcn CLI fetches one item manifest and writes its files into the configured aliases. Use
          the item URL, not only the index, when installing a single component.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Intended command. The Pages site is not live yet.
pnpm dlx shadcn@latest add https://wirtualize.github.io/wui/r/button.json

# Index of every item.
https://wirtualize.github.io/wui/r/registry.json`}
      />

      <SectionHeading id="manifest" title="Manifest shape" />
      <CodeBlock
        filename="r/button.json"
        language="json"
        code={`{
  "name": "button",
  "type": "registry:ui",
  "title": "Button",
  "description": "Accessible button with variants and sizes.",
  "dependencies": ["class-variance-authority", "radix-ui"],
  "registryDependencies": ["utils", "icon"],
  "files": [
    {
      "path": "components/wui/button.tsx",
      "type": "registry:ui",
      "content": "..."
    }
  ]
}`}
      />
      <div className="docs-prose">
        <p>
          Generated imports target consumer aliases: <code>@/components/wui/*</code>,{" "}
          <code>@/lib/wui/*</code> and <code>@/styles/wui/*</code>. Core imports are rewritten to local
          keymap or fuzzy modules instead of requiring the npm core package.
        </p>
      </div>

      <SectionHeading id="items" title="Items and dependencies" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Item
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Content
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Package dependencies
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Registry dependencies
              </th>
            </tr>
          </thead>
          <tbody>
            {registryItems.map(([name, content, dependencies, registryDependencies]) => (
              <tr key={name} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{name}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{content}</td>
                <td className="px-3 py-2 align-top font-mono text-[11px] text-on-surface-variant">
                  {dependencies}
                </td>
                <td className="px-3 py-2 align-top font-mono text-[11px] text-on-surface-variant">
                  {registryDependencies}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading id="validation" title="Generation and validation" />
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm build:registry   # emit r/*.json and r/registry.json
pnpm validate:design  # raw colors, arbitrary palette utilities, off-grid spacing
pnpm typecheck
pnpm build            # production packages, registry and docs`}
      />
      <div className="docs-prose">
        <p>
          A registry item must be self-contained after import rewriting. It must not depend on private
          WUI packages, raw color values, off-grid spacing or a global reset. Keep the item manifest and
          the source file in the same change, and run the design validator before proposing it.
        </p>
      </div>

      <SectionHeading id="contribute" title="Contribute a component" />
      <div className="docs-prose">
        <ol>
          <li>Build and document the component in <code>packages/ui/src/components</code>.</li>
          <li>Add any new source mapping to the registry generator targets.</li>
          <li>Register the item in <code>registry/registry.config.json</code> with its dependencies.</li>
          <li>Run <code>pnpm build:registry</code> and inspect the generated manifest and rewritten imports.</li>
          <li>Verify the component in a clean consumer project once publication or a local registry is available.</li>
          <li>Add a docs page with examples, API, accessibility notes and limitations.</li>
        </ol>
      </div>
      <Callout tone="info" title="What is verified today">
        <p>
          Registry generation exists and the static assets are produced from source. A clean-consumer
          <code> shadcn add</code> install has been verified locally for <code>button</code> and the
          composite <code>file-browser</code> item, including TypeScript checks. The hosted URL is still
          pending GitHub Pages deployment; see{" "}
          <a href={`${REPO_URL}/blob/main/STATUS.md`} target="_blank" rel="noreferrer">
            STATUS.md
          </a>
          .
        </p>
      </Callout>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="menu_book">
          <Link to="/docs/contributing">Contributing</Link>
        </Button>
        <Button asChild variant="ghost" icon="history">
          <Link to="/docs/changelog">Changelog</Link>
        </Button>
      </div>
    </>
  )
}
