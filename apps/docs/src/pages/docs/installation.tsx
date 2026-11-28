import { Link } from "react-router-dom"
import { Badge, Button, Icon } from "@wirtualize/wui"
import { Callout, CodeBlock, PageHeader, SectionHeading } from "../../components/page"

const REPO_URL = "https://github.com/wirtualize/wui"

export function InstallationPage() {
  return (
    <>
      <PageHeader
        eyebrow="Start"
        title="Installation"
        description="Add WUI to a React application, load its stylesheet and decide whether you need the optional desktop runtime. The packages are pre-release and not yet published to npm."
        badges={
          <>
            <Badge variant="outline">0.1.0</Badge>
            <Badge variant="warning" dot>
              Unpublished
            </Badge>
          </>
        }
        actions={
          <Button asChild variant="outline" iconRight="arrow_forward">
            <Link to="/docs/quick-start">Quick start</Link>
          </Button>
        }
      />

      <Callout tone="warning" title="Package status">
        <p>
          The package names <code>@wirtualize/wui-core</code>, <code>@wirtualize/wui</code> and{" "}
          <code>@wirtualize/wui-desktop</code> are the intended public names. Nothing has been
          published to npm. <code>@wirtualize</code> namespace ownership and permissions are
          unverified, and the MIT licence still needs owner confirmation.
        </p>
        <p>
          Local workspace consumption is verified in this repository: the docs application imports
          all three packages through workspace links and type-checks against them. npm publication is
          pending owner verification. Do not copy a version number from this page into a production
          manifest until a release exists.
        </p>
      </Callout>

      <SectionHeading id="requirements" title="Requirements" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Requirement
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Version
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Node.js", "22 or newer", "The repository declares engines.node >= 22."],
              ["pnpm", "12", "The workspace is pinned to pnpm 12.18.0."],
              ["React", "18 or newer", "React 19 is the tested target; the peer range is >=18."],
              [
                "Tailwind CSS",
                "v4, for source utilities",
                "Only required when you compile WUI component classes in your own build.",
              ],
              [
                "Radix primitives",
                "Installed by the package",
                "WUI depends on the radix-ui package; do not add a second copy.",
              ],
            ].map(([requirement, version, notes]) => (
              <tr key={requirement} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {requirement}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary">
                  {version}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading
        id="workspace"
        title="Use the workspace packages"
        description="Until npm publication, consume the packages with a pnpm workspace link."
      />
      <div className="docs-prose">
        <p>
          The repository is a pnpm workspace. A sibling application can depend on the packages
          directly; pnpm resolves the workspace version without downloading anything from a registry.
        </p>
      </div>
      <CodeBlock
        filename="pnpm-workspace.yaml"
        language="yaml"
        code={`packages:
  - "apps/*"
  - "packages/*"`}
      />
      <CodeBlock
        filename="apps/web/package.json"
        language="json"
        code={`{
  "private": true,
  "dependencies": {
    "@wirtualize/wui": "workspace:*",
    "@wirtualize/wui-core": "workspace:*",
    "@wirtualize/wui-desktop": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}`}
      />
      <div className="docs-prose">
        <p>
          Run <code>pnpm install</code> from the workspace root. The registry commands below are the
          intended consumer path once the packages exist; they are not currently runnable against a
          public registry.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Intended after npm publication; not available yet.
pnpm add @wirtualize/wui @wirtualize/wui-core

# Add the optional desktop runtime.
pnpm add @wirtualize/wui-desktop`}
      />

      <SectionHeading id="styles" title="Load the stylesheet" />
      <div className="docs-prose">
        <p>
          WUI ships no global reset and no document-level typography defaults. The stylesheet contains
          generated tokens, the Tailwind theme bridge, shadcn variable aliases, glass tiers, focus
          rings, icon rules and motion keyframes. Import it once at your application entry point.
        </p>
      </div>
      <CodeBlock
        filename="src/main.tsx"
        language="tsx"
        code={`import React from "react"
import ReactDOM from "react-dom/client"
import "@wirtualize/wui/styles.css"
import { App } from "./App"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`}
      />
      <div className="docs-prose">
        <p>
          Desktop applications can import the desktop stylesheet instead. It imports the component
          stylesheet, adds window, dock, panel and wallpaper rules, and does not introduce a reset.
        </p>
      </div>
      <CodeBlock
        filename="src/desktop-entry.tsx"
        language="tsx"
        code={`import "@wirtualize/wui-desktop/styles.css"
import { Desktop } from "@wirtualize/wui-desktop"`}
      />

      <SectionHeading
        id="tailwind"
        title="Tailwind v4 for source utilities"
        description="WUI components use Tailwind utilities over semantic CSS variables. Your build must see those classes."
      />
      <div className="docs-prose">
        <p>
          When you consume the components as source rather than a prebuilt CSS bundle, point Tailwind
          v4 at the package source. Tailwind v4 ignores <code>node_modules</code> during automatic
          content detection, so an explicit <code>@source</code> is required. The CSS-first
          configuration replaces a JavaScript Tailwind config.
        </p>
      </div>
      <CodeBlock
        filename="src/styles.css"
        language="css"
        code={`@import "tailwindcss";
@import "@wirtualize/wui/styles.css";

/* Required when Tailwind must generate classes used inside the package source. */
@source "../node_modules/@wirtualize/wui/src";
@source "../node_modules/@wirtualize/wui-desktop/src";`}
      />
      <Callout tone="info" title="Why the extra source path">
        A prebuilt CSS file can carry tokens and structural rules, but it cannot know which utility
        classes your application uses. The <code>@source</code> line lets Tailwind scan WUI source and
        emit only the utilities that appear there. If your bundler already processes the package
        source through Tailwind, the path should point at that resolved location instead.
      </Callout>

      <SectionHeading
        id="registry"
        title="Install one component from the registry"
        description="The shadcn registry is generated from WUI source. The public URL is the intended address pending live Pages deployment."
      />
      <div className="docs-prose">
        <p>
          Individual components can be copied into a consumer project through the shadcn CLI. The
          registry is designed for ownership: the generated files land in your repository and you
          maintain them from there.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Intended registry URL. GitHub Pages is not deployed yet,
# so this command is documentation, not a working install today.
pnpm dlx shadcn@latest add https://wirtualize.github.io/wui/r/button.json`}
      />
      <Callout tone="warning" title="Live deployment pending">
        <p>
          <code>https://wirtualize.github.io/wui/r/</code> is the intended registry base. The
          repository is private and GitHub Pages access is blocked until the owner makes the
          repository public or enables private Pages. The site is not live. Local registry
          generation and clean-consumer installation are verified for <code>button</code> and the
          composite <code>file-browser</code> item; see STATUS.md.
        </p>
      </Callout>
      <div className="docs-prose">
        <p>
          Registry items declare their own dependencies and registry dependencies. For example, the
          button item depends on <code>class-variance-authority</code> and <code>radix-ui</code>, and
          pulls the <code>utils</code> and <code>icon</code> items. See{" "}
          <Link to="/docs/registry">Registry</Link> for manifests and contribution rules.
        </p>
      </div>

      <SectionHeading id="verify" title="Verify the installation" />
      <div className="docs-prose">
        <p>
          In the repository, run the same gates used by CI. In a consumer project, at minimum run a
          production build and a strict type check; missing styles or missing utility classes usually
          appear as layout regressions rather than type errors.
        </p>
      </div>
      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`pnpm validate:tokens   # token structure, DESIGN.md parity, contrast
pnpm validate:design   # raw colors, arbitrary palette utilities, off-grid spacing
pnpm typecheck         # strict TypeScript
pnpm test              # Vitest
pnpm build             # packages, registry and docs production build`}
      />

      <SectionHeading id="pitfalls" title="Common pitfalls" />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Symptom
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Cause
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Fix
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "Components render unstyled",
                "The WUI stylesheet is not imported.",
                "Import @wirtualize/wui/styles.css once at the entry point.",
              ],
              [
                "Layout classes are missing",
                "Tailwind did not scan the package source.",
                "Add an explicit @source for the package src directory.",
              ],
              [
                "Fonts fall back to system sans",
                "WUI does not load font files.",
                "Load Red Hat Text, Geist and Geist Mono in the host application.",
              ],
              [
                "Icons show as text names",
                "Material Symbols is not loaded, or another icon set is expected.",
                "Load Material Symbols Outlined or bind a component set through <Icon source>.",
              ],
              [
                "Two React copies",
                "A consumer dependency pulled its own React.",
                "Keep React and React DOM as peer dependencies at the application root.",
              ],
              [
                "Theme does not reach a portal",
                "The provider is scoped to a subtree, but the portal is outside it.",
                "Use applyToDocument for full-page themes, or scope the portal under the provider.",
              ],
            ].map(([symptom, cause, fix]) => (
              <tr key={symptom} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="px-3 py-2 align-top text-body text-on-surface">{symptom}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{cause}</td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">{fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        <Link
          to="/docs/quick-start"
          className="wui-focus flex items-center gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-3.5 hover:border-primary/40"
        >
          <Icon name="rocket_launch" size={18} className="text-primary" />
          <span>
            <span className="block text-title text-on-surface">Quick start</span>
            <span className="block text-body-sm text-on-surface-variant">
              Build a component and a small desktop app.
            </span>
          </span>
          <Icon name="arrow_forward" size={16} className="ml-auto text-on-surface-variant" />
        </Link>
        <a
          href={`${REPO_URL}/blob/main/STATUS.md`}
          target="_blank"
          rel="noreferrer"
          className="wui-focus flex items-center gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-3.5 hover:border-primary/40"
        >
          <Icon name="fact_check" size={18} className="text-primary" />
          <span>
            <span className="block text-title text-on-surface">Repository status</span>
            <span className="block text-body-sm text-on-surface-variant">
              Current blockers and owner actions.
            </span>
          </span>
          <Icon name="open_in_new" size={16} className="ml-auto text-on-surface-variant" />
        </a>
      </div>
    </>
  )
}
