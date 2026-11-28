import { Link } from "react-router-dom"
import { Badge, Button, Icon, Separator, type IconName } from "@wirtualize/wui"
import { Callout, PageHeader, SectionHeading, StatusBadge } from "../../components/page"

const REPO_URL = "https://github.com/wirtualize/wui"

const layers: {
  packageName: string
  title: string
  description: string
  icon: IconName
  status: "stable" | "experimental" | "planned"
}[] = [
  {
    packageName: "@wirtualize/wui-core",
    title: "Core",
    description:
      "Framework-independent tokens, geometry, window state, key dispatch, fuzzy matching and persistence. No React, no DOM, no host integration.",
    icon: "memory",
    status: "stable",
  },
  {
    packageName: "@wirtualize/wui",
    title: "Components",
    description:
      "React controls, overlays, application layouts, data views, settings and the scoped theme provider. No desktop runtime required.",
    icon: "widgets",
    status: "stable",
  },
  {
    packageName: "@wirtualize/wui-desktop",
    title: "Desktop",
    description:
      "Optional shell: isolated store, windows, panel, dock, launcher, workspaces, notifications and session restore.",
    icon: "desktop_windows",
    status: "stable",
  },
]

const influences: { system: string; share: string; contribution: string }[] = [
  {
    system: "UmbrelOS",
    share: "30%",
    contribution:
      "Desktop spatiality, expressive wallpaper integration, generous window and dock geometry, layered translucency on chrome and cohesive first-party apps.",
  },
  {
    system: "Linear",
    share: "20%",
    contribution:
      "Crisp application interiors, restrained color, hairline separators, disciplined density and optical alignment.",
  },
  {
    system: "macOS",
    share: "15%",
    contribution:
      "Floating window conventions, dock indicators, unified titlebars, frosted chrome and predictable contextual menus.",
  },
  {
    system: "Raycast",
    share: "10%",
    contribution:
      "Keyboard-first command palette, instant fuzzy search, contextual actions and tactile micro-interactions.",
  },
  {
    system: "GNOME / Libadwaita",
    share: "10%",
    contribution:
      "Container-aware adaptive layouts, progressive disclosure in settings and unified application header bars.",
  },
  {
    system: "COSMIC / Hyprland",
    share: "10%",
    contribution:
      "Interruptible window motion, configurable gaps, workspace switching and optional automatic tiling.",
  },
  {
    system: "Windows 11, shadcn/ui, Geist",
    share: "5%",
    contribution:
      "Practical snap zones, developer-owned composable primitives and refined interface typography.",
  },
]

function LayerDiagram() {
  return (
    <figure className="my-6 overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-1.5 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/40 p-3">
          <span className="flex items-center gap-2 text-label font-medium text-on-surface">
            <Icon name="data_object" size={16} className="text-tertiary" />
            Token source
          </span>
          <code className="font-mono text-[11px] text-on-surface-variant">tokens/wui.tokens.json</code>
          <span className="text-body-sm text-on-surface-variant">DTCG source of truth</span>
        </div>
        <Icon name="arrow_forward" size={16} className="mx-auto rotate-90 text-on-surface-variant sm:rotate-0" />
        {layers.map((layer, index) => (
          <div key={layer.packageName} className="contents">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/40 p-3">
              <span className="flex items-center gap-2 text-label font-medium text-on-surface">
                <Icon name={layer.icon} size={16} className="text-primary" />
                {layer.title}
              </span>
              <code className="truncate font-mono text-[11px] text-on-surface-variant">
                {layer.packageName}
              </code>
              <StatusBadge status={layer.status} />
            </div>
            {index < layers.length - 1 ? (
              <Icon
                name="arrow_forward"
                size={16}
                className="mx-auto rotate-90 text-on-surface-variant sm:rotate-0"
              />
            ) : null}
          </div>
        ))}
      </div>
      <figcaption className="pt-3 text-body-sm text-on-surface-variant">
        Dependency direction is left to right. Core never imports React or the desktop layer; the
        desktop layer is never required by components.
      </figcaption>
    </figure>
  )
}

export default function IntroductionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Wirtualize WUI"
        title="A desktop interface language for the web"
        description="WUI is a React component library, a framework-independent token and state layer, and an optional window manager. It is designed for applications that should feel like a real desktop without pretending to be an operating system."
        badges={
          <>
            <Badge variant="outline">Pre-release · 0.1.0</Badge>
            <Badge variant="neutral">MIT (declared)</Badge>
            <Badge variant="neutral">React 19</Badge>
          </>
        }
        actions={
          <Button asChild iconRight="arrow_forward">
            <Link to="/docs/installation">Install</Link>
          </Button>
        }
      />

      <div className="docs-prose">
        <p>
          WUI combines a precise application interior with a warm, spatial desktop shell. It is built
          on React, Radix primitives, Tailwind v4 and W3C DTCG design tokens, with a shadcn-compatible
          token bridge. Every layer can be consumed on its own. A standalone settings screen does not
          need to import a window manager, and a window manager does not need to own application
          styling.
        </p>
        <p>
          The library powers Wirtualize Webtop, but it has no dependency on Webtop, WebMachine, wland
          or any host operating system. Those systems provide operating-system surfaces; WUI provides
          the interface language and the browser-side desktop primitives.
        </p>
      </div>

      <SectionHeading
        id="layers"
        title="Three layers, one language"
        description="Install only what the product needs. The package boundaries are enforced by dependency direction."
      />
      <LayerDiagram />

      <div className="grid gap-2 sm:grid-cols-3">
        {layers.map((layer) => (
          <section
            key={layer.packageName}
            className="flex flex-col gap-2 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4"
          >
            <span className="grid size-8 place-items-center rounded-[var(--wui-radius-sm)] bg-primary-container/40 text-on-primary-container">
              <Icon name={layer.icon} size={18} />
            </span>
            <h3 className="text-title-lg text-on-surface">{layer.title}</h3>
            <code className="font-mono text-[11px] text-tertiary">{layer.packageName}</code>
            <p className="text-body text-on-surface-variant">{layer.description}</p>
          </section>
        ))}
      </div>

      <SectionHeading
        id="not"
        title="What WUI is not"
        description="The boundaries matter as much as the features."
      />
      <div className="docs-prose">
        <ul>
          <li>
            <strong>Not a Webtop, WebMachine or wland dependency.</strong> WUI never talks to a
            virtual machine, a Wayland compositor or a host filesystem. Webtop-specific integration
            belongs in Webtop.
          </li>
          <li>
            <strong>Not a macOS clone.</strong> Window controls are neutral and original. The
            geometry, typography and surface hierarchy are their own language, synthesised from
            several systems.
          </li>
          <li>
            <strong>Not a general SaaS dashboard kit.</strong> Glass is reserved for desktop chrome
            and ephemeral overlays. Application interiors stay crisp, near-opaque and readable.
          </li>
          <li>
            <strong>Not an operating system.</strong> The desktop runtime manages browser-side
            windows, workspaces and notifications. It does not launch processes, mount storage or
            grant permissions.
          </li>
        </ul>
      </div>

      <SectionHeading
        id="influences"
        title="Design influences"
        description="Structural principles are borrowed deliberately; visual chrome is not copied."
      />
      <div className="overflow-x-auto rounded-[var(--wui-radius-md)] border border-outline-variant/60">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-container/60">
            <tr className="border-b border-outline-variant/60">
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Reference
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                Share
              </th>
              <th scope="col" className="px-3 py-2 text-label font-medium text-on-surface-variant">
                What WUI takes
              </th>
            </tr>
          </thead>
          <tbody>
            {influences.map((influence) => (
              <tr key={influence.system} className="border-b border-outline-variant/30 last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2 align-top text-body text-on-surface">
                  {influence.system}
                </td>
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-body-sm text-tertiary tabular">
                  {influence.share}
                </td>
                <td className="px-3 py-2 align-top text-body-sm text-on-surface-variant">
                  {influence.contribution}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-body-sm text-on-surface-variant">
        Percentages are the synthesis weights recorded in{" "}
        <a
          className="text-primary underline underline-offset-4"
          href={`${REPO_URL}/blob/main/DESIGN.md`}
          target="_blank"
          rel="noreferrer"
        >
          DESIGN.md
        </a>
        . They describe emphasis, not a measured similarity score.
      </p>

      <SectionHeading id="audience" title="Who it is for" />
      <div className="grid gap-2 sm:grid-cols-3">
        {[
          {
            icon: "desktop_windows" as IconName,
            title: "Desktop-style products",
            body: "Web IDEs, admin consoles, creative tools and virtual desktops that need windows, panels and a real information hierarchy.",
          },
          {
            icon: "extension" as IconName,
            title: "Product teams with a system",
            body: "Teams that already own a brand and want semantic tokens, composition and source-level control instead of a locked component theme.",
          },
          {
            icon: "accessibility_new" as IconName,
            title: "Accessibility-conscious teams",
            body: "Teams that need visible focus, keyboard paths, reduced motion, forced-colors behavior and contrast checks treated as release gates.",
          },
        ].map((audience) => (
          <section
            key={audience.title}
            className="flex flex-col gap-2 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-4"
          >
            <Icon name={audience.icon} size={20} className="text-primary" />
            <h3 className="text-title text-on-surface">{audience.title}</h3>
            <p className="text-body-sm text-on-surface-variant">{audience.body}</p>
          </section>
        ))}
      </div>

      <SectionHeading id="status" title="Pre-release status" />
      <Callout tone="warning" title="Read the status before planning a release">
        The repository is at <code>0.1.0</code>. Foundation, components and the desktop runtime are
        implemented, type-check clean and documented at{" "}
        <a href="https://wirtualize.github.io/wui/">wirtualize.github.io/wui</a>. Nothing is published
        to npm; the npm namespace and licence remain owner decisions. See{" "}
        <a href={`${REPO_URL}/blob/main/STATUS.md`} target="_blank" rel="noreferrer">
          STATUS.md
        </a>{" "}
        for the current blockers. Component pages mark APIs as stable, experimental or planned;
        package distribution is separate from API status.
      </Callout>

      <div className="grid gap-2 sm:grid-cols-3">
        {[
          {
            status: "stable" as const,
            body: "Public API and behavior are documented and covered by the quality gates. A pre-release package can still change, but not silently.",
          },
          {
            status: "experimental" as const,
            body: "May change between pre-releases. No currently documented component is marked experimental.",
          },
          {
            status: "planned" as const,
            body: "Tracked in ROADMAP.md and not implemented. Planned work is never described as available.",
          },
        ].map((entry) => (
          <div
            key={entry.status}
            className="flex flex-col gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-lowest p-3"
          >
            <StatusBadge status={entry.status} />
            <p className="text-body-sm text-on-surface-variant">{entry.body}</p>
          </div>
        ))}
      </div>

      <Separator className="my-8" />

      <div className="grid gap-2 sm:grid-cols-2">
        {[
          {
            to: "/docs/installation",
            icon: "download" as IconName,
            title: "Installation",
            body: "Workspace setup, CSS, Tailwind v4 requirements and the registry caveat.",
          },
          {
            to: "/docs/quick-start",
            icon: "rocket_launch" as IconName,
            title: "Quick start",
            body: "A first component, a scoped theme and a small desktop application.",
          },
          {
            to: "/docs/components",
            icon: "widgets" as IconName,
            title: "Components",
            body: "Live examples, API tables and accessibility notes for every component.",
          },
          {
            to: "/playground",
            icon: "apps" as IconName,
            title: "Playground",
            body: "The real components and desktop runtime with fixture applications.",
          },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="wui-focus group flex items-start gap-3 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-lowest p-3.5 transition-colors duration-100 hover:border-primary/40 hover:bg-surface-container/40"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-[var(--wui-radius-sm)] bg-surface-container text-on-surface-variant">
              <Icon name={link.icon} size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 text-title text-on-surface">
                {link.title}
                <Icon
                  name="arrow_forward"
                  size={14}
                  className="text-on-surface-variant transition-transform duration-100 group-hover:translate-x-0.5"
                />
              </span>
              <span className="mt-0.5 block text-body-sm text-on-surface-variant">{link.body}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}
