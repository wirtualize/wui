import { Link } from "react-router-dom"
import { Badge, Button, Icon, Separator } from "@wirtualize/wui"
import { Callout, CodeBlock, PageHeader, SectionHeading, StatusBadge } from "../../components/page"

const REPO_URL = "https://github.com/wirtualize/wui"

const packages = [
  {
    name: "@wirtualize/wui-core",
    responsibility:
      "Framework-independent TypeScript: generated tokens, geometry, observable desktop store, keymap, fuzzy ranking and persistence.",
    forbidden: "React, DOM, CSS, desktop shell, host APIs",
    status: "stable" as const,
  },
  {
    name: "@wirtualize/wui",
    responsibility:
      "React components, Radix primitives, Tailwind utilities over semantic variables, app layouts, data views and the theme provider.",
    forbidden: "Required desktop provider, singleton state, global reset",
    status: "stable" as const,
  },
  {
    name: "@wirtualize/wui-desktop",
    responsibility:
      "Optional shell: DesktopProvider, Desktop, Window, Dock, SystemPanel, launcher, task switcher and wallpapers.",
    forbidden: "Host OS access, process management, storage mounts",
    status: "stable" as const,
  },
]

function PackageDiagram() {
  return (
    <figure className="my-6 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex flex-col items-stretch gap-2">
        <div className="mx-auto flex w-full max-w-md flex-col gap-1 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/40 p-3 text-center">
          <span className="text-label font-medium text-on-surface">Canonical token source</span>
          <code className="font-mono text-[11px] text-tertiary">tokens/wui.tokens.json</code>
        </div>
        <div className="flex items-center justify-center gap-2 text-body-sm text-on-surface-variant">
          <Icon name="arrow_downward" size={14} />
          <code className="font-mono text-[11px]">scripts/build-tokens.mjs</code>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {packages.map((entry) => (
            <div
              key={entry.name}
              className="flex flex-col gap-1.5 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/40 p-3"
            >
              <code className="font-mono text-[11px] font-medium text-on-surface">{entry.name}</code>
              <span className="text-body-sm text-on-surface-variant">{entry.responsibility}</span>
            </div>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container/30 px-2 py-1.5 text-body-sm text-on-surface-variant">
            <Icon name="arrow_forward" size={14} /> {"components → core"}
          </div>
          <div className="flex items-center justify-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container/30 px-2 py-1.5 text-body-sm text-on-surface-variant">
            <Icon name="arrow_forward" size={14} /> {"desktop → components + core"}
          </div>
          <div className="flex items-center justify-center gap-2 rounded-[var(--wui-radius-sm)] bg-surface-container/30 px-2 py-1.5 text-body-sm text-on-surface-variant">
            <Icon name="arrow_upward" size={14} /> docs imports all three
          </div>
        </div>
      </div>
      <figcaption className="pt-3 text-body-sm text-on-surface-variant">
        The dependency direction never reverses. Core has no React import; the docs application is a
        consumer, not part of the library runtime.
      </figcaption>
    </figure>
  )
}

export function ArchitecturePage() {
  return (
    <>
      <PageHeader
        eyebrow="Start"
        title="Architecture"
        description="A pnpm monorepo with three independently consumable library layers and one documentation application. Boundaries are enforced by imports, not by convention alone."
        badges={
          <>
            <Badge variant="outline">pnpm workspace</Badge>
            <Badge variant="neutral">Strict TypeScript</Badge>
            <Badge variant="neutral">Tailwind v4</Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" icon="open_in_new">
            <a href={`${REPO_URL}/blob/main/ARCHITECTURE.md`} target="_blank" rel="noreferrer">
              ARCHITECTURE.md
            </a>
          </Button>
        }
      />

      <SectionHeading
        id="packages"
        title="Packages and dependency direction"
        description="Use the component layer without a desktop. Use the desktop without a host operating system."
      />
      <PackageDiagram />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Package
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Responsibility
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Must not contain
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {packages.map((entry) => (
              <tr key={entry.name} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{entry.name}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {entry.responsibility}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {entry.forbidden}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <StatusBadge status={entry.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="info" title="Distribution is separate from API status">
        The packages are pre-release and unpublished. Their APIs are documented as stable where the
        catalog says so, but there is no npm release, and the registry and Pages deployment are still
        owner-gated. See <Link to="/docs/installation">Installation</Link> for the current path.
      </Callout>

      <SectionHeading
        id="core"
        title="Headless store and pure geometry"
        description="Desktop state lives outside React. React is a view over an observable store, not the owner of window state."
      />
      <div className="docs-prose">
        <p>
          <code>DesktopStore</code> holds windows, workspaces, notifications, focus, stacking and the
          launcher flag. Geometry functions are pure: clamp, resize, concentric radius and snap-zone
          geometry take rectangles and return rectangles. Pointer gestures compute local geometry and
          commit once on pointer-up, so React does not rerender on every pointer event.
        </p>
      </div>
      <CodeBlock
        filename="Headless usage"
        language="ts"
        code={`import { DesktopStore, createInitialState } from "@wirtualize/wui-core"

const store = new DesktopStore(createInitialState({ workspaceCount: 4 }))

const unsubscribe = store.subscribe(() => {
  const state = store.getState()
  render(state.windows, state.activeWorkspaceId)
})

const windowId = store.openWindow({
  appId: "files",
  title: "Files",
  icon: "folder",
  geometry: { width: 720, height: 480 },
})

store.snapWindow(windowId, "left-half")
store.createWorkspace("Research")
store.switchWorkspace(store.getState().workspaces[1]!.id)

unsubscribe()`}
      />
      <div className="docs-prose">
        <p>
          The React bindings use <code>useSyncExternalStore</code>. <code>useDesktopState</code>{" "}
          subscribes to the nearest store; <code>useDesktopWindow</code> selects one window. Components
          never reach for module-level singletons, so two desktops on one page keep separate windows,
          focus and persistence.
        </p>
      </div>

      <SectionHeading
        id="tokens"
        title="Token pipeline"
        description="One DTCG source, generated CSS and TypeScript, exact parity checks against DESIGN.md."
      />
      <div className="docs-prose">
        <p>
          <code>tokens/wui.tokens.json</code> uses W3C DTCG syntax for color, font, typography,
          dimension, duration and cubic-bezier groups. The generator resolves font aliases and emits
          light and dark color blocks, density blocks, effects blocks, high-contrast, forced-colors and
          reduced-motion overrides, plus a typed TypeScript module for core consumers.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          {
            path: "packages/ui/src/styles/tokens.generated.css",
            body: "CSS custom properties, density/effects blocks and the @theme inline bridge. Never edited by hand.",
            icon: "palette" as const,
          },
          {
            path: "packages/core/src/tokens.generated.ts",
            body: "Typed token constants and DensityMode, EffectsProfile, ThemeName and ColorRole types.",
            icon: "code" as const,
          },
        ].map((item) => (
          <div
            key={item.path}
            className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3"
          >
            <span className="flex items-center gap-2 text-label font-medium text-on-surface">
              <Icon name={item.icon} size={16} className="text-primary" />
              Generated output
            </span>
            <code className="mt-2 block break-all font-mono text-[11px] text-tertiary">{item.path}</code>
            <p className="mt-1 text-body-sm text-on-surface-variant">{item.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm" icon="data_object">
          <Link to="/docs/tokens">Token architecture</Link>
        </Button>
        <Button asChild variant="ghost" size="sm" icon="rule">
          <a href={`${REPO_URL}/blob/main/QUALITY.md`} target="_blank" rel="noreferrer">
            Quality gates
          </a>
        </Button>
      </div>

      <SectionHeading
        id="shadcn"
        title="The shadcn bridge"
        description="WUI keeps --wui-* as the canonical names and maps standard shadcn variables onto the same values."
      />
      <div className="docs-prose">
        <p>
          A shadcn component can live beside a WUI component under the same theme. The bridge aliases{" "}
          <code>--background</code>, <code>--foreground</code>, <code>--card</code>,{" "}
          <code>--popover</code>, <code>--primary</code>, <code>--muted</code>, <code>--border</code>,{" "}
          <code>--input</code>, <code>--ring</code> and <code>--radius</code>. WUI classes still use
          semantic utilities such as <code>bg-surface-container</code>; the aliases exist for
          interoperability, not as a second visual language.
        </p>
      </div>
      <CodeBlock
        filename="packages/ui/src/styles.css"
        language="css"
        code={`@theme inline {
  --color-surface: var(--wui-surface);
  --color-on-surface: var(--wui-on-surface);
  --color-outline: var(--wui-outline);

  --color-background: var(--wui-background);
  --color-foreground: var(--wui-on-background);
  --color-card: var(--wui-surface-container);
  --color-ring: var(--wui-primary);
}`}
      />

      <SectionHeading
        id="isolation"
        title="Multiple instances, SSR and global behavior"
        description="No mandatory singleton, no document-level reset, no listener installed just by importing the library."
      />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Concern
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Behavior
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Theme scope",
                "ThemeProvider sets data attributes on its own wrapper. applyToDocument is opt-in for full-page apps.",
              ],
              [
                "Desktop instances",
                "Every DesktopProvider creates one store. Persistence keys are namespaced per instance.",
              ],
              [
                "Keyboard",
                "The desktop listens on document only while mounted and ignores events outside its own root.",
              ],
              [
                "CSS reset",
                "WUI ships none. The host owns the document, body and typography defaults.",
              ],
              [
                "SSR",
                "Theme and store creation guard window access. The desktop canvas needs a measured client surface; render it after mount.",
              ],
              [
                "Portals",
                "Radix portals inherit the provider only when the provider wraps the portal destination in the DOM or the theme is applied to the document.",
              ],
            ].map(([concern, behavior]) => (
              <tr key={concern} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {concern}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CodeBlock
        filename="Two isolated desktops"
        language="tsx"
        code={`<div className="grid gap-4 lg:grid-cols-2">
  <Desktop
    apps={personalApps}
    persistence={{ key: "personal" }}
    defaultAppearance={{ theme: "light", wallpaper: "meadow" }}
  />
  <Desktop
    apps={workApps}
    persistence={{ key: "work" }}
    defaultAppearance={{ theme: "dark", wallpaper: "graphite" }}
  />
</div>`}
      />

      <SectionHeading id="commands" title="Build, test and validate" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Command
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Scope
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["pnpm build:tokens", "Regenerate CSS and TypeScript from DTCG."],
              ["pnpm validate:tokens", "DTCG structure, DESIGN.md parity, 88 declared contrast checks."],
              ["pnpm validate:design", "Raw colors, arbitrary palette utilities, off-grid spacing, forbidden transitions."],
              ["pnpm typecheck", "Strict TypeScript across packages and docs."],
              ["pnpm test", "Vitest unit and component tests."],
              ["pnpm test:e2e", "Playwright browser, keyboard and axe checks."],
              ["pnpm build", "Packages, registry and static docs."],
            ].map(([command, scope]) => (
              <tr key={command} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top">
                  <code className="font-mono text-[12px] text-on-surface">{command}</code>
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="warning" title="What is not yet true">
        <p>
          No npm release exists. GitHub Pages is deployed at <a href="https://wirtualize.github.io/wui/">wirtualize.github.io/wui</a>. The Playwright and axe suite passes,
          including every component page and the playground; the full visual-regression matrix and
          hardware-accelerated performance baselines are still being completed. Provisional
          software-rendered interaction measurements live in <code>bench/</code>.{" "}
          <a href={`${REPO_URL}/blob/main/STATUS.md`} target="_blank" rel="noreferrer">
            STATUS.md
          </a>{" "}
          records the exact state.
        </p>
      </Callout>

      <Separator className="my-8" />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" icon="schema">
          <Link to="/docs/desktop">Desktop primitives</Link>
        </Button>
        <Button asChild variant="ghost" icon="menu_book">
          <a href={`${REPO_URL}/blob/main/INTERACTIONS.md`} target="_blank" rel="noreferrer">
            Interaction model
          </a>
        </Button>
      </div>
    </>
  )
}
