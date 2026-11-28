import * as React from "react"
import {
  Badge,
  Button,
  Icon,
  type IconName,
} from "@wirtualize/wui"

const MarketingDesktop = React.lazy(() => import("../components/marketing-desktop"))

const features: { icon: IconName; title: string; description: string }[] = [
  {
    icon: "layers",
    title: "Three layers, one language",
    description:
      "Framework-independent tokens and window state, React components, and an optional desktop shell. Use only the layers you need.",
  },
  {
    icon: "tune",
    title: "Density and effects are first-class",
    description:
      "Compact, Comfortable and Touch controls; Rich, Balanced and Performance chrome. Identical geometry, honest contrast.",
  },
  {
    icon: "window",
    title: "Windowing without lock-in",
    description:
      "Dragging, resizing, snapping, tiling, workspaces and session restore — powered by a headless store and arbitrary React content.",
  },
  {
    icon: "palette",
    title: "Tokens you can trust",
    description:
      "DTCG source generates CSS and TypeScript. CI verifies exact DESIGN.md parity and 88 contrast pairs across both themes.",
  },
  {
    icon: "accessibility_new",
    title: "Accessible by construction",
    description:
      "Radix primitives, visible focus, keyboard alternatives, reduced motion and forced-colors behavior are baseline requirements.",
  },
  {
    icon: "speed",
    title: "Performance is a profile",
    description:
      "Performance effects drop blur and tint while keeping every function. Direct manipulation is frame-coalesced and never uses catch-all transitions.",
  },
]


export default MarketingDesktop
export function Home() {
  React.useEffect(() => {
    document.title = "Wirtualize WUI — Desktop-grade React interfaces"
  }, [])
  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="docs-hero-glow pointer-events-none absolute inset-x-0 top-0 h-[680px]" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-10 pt-16 text-center lg:px-8 lg:pt-24">
          <Badge variant="outline" className="mb-5 gap-1.5">
            <span className="size-1.5 rounded-full bg-success" />
            Pre-release · 0.1.0 · MIT
          </Badge>
          <h1 className="max-w-4xl text-display-lg text-on-surface sm:text-display-lg">
            Desktop-grade interfaces,
            <span className="block text-on-surface-variant">built for the web.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-body-lg text-on-surface-variant">
            WUI is a React component library and optional window manager for serious web
            applications. Composable like shadcn, warm like a real desktop, precise where it
            matters.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            <Button asChild size="lg" iconRight="arrow_forward">
              <a href={`${import.meta.env.BASE_URL}docs`}>Get started</a>
            </Button>
            <Button asChild size="lg" variant="outline" icon="apps">
              <a href={`${import.meta.env.BASE_URL}playground`}>Open playground</a>
            </Button>
            <Button asChild size="lg" variant="ghost" icon="code">
              <a href="https://github.com/wirtualize/wui" target="_blank" rel="noreferrer">GitHub</a>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium uppercase tracking-[0.12em] text-on-surface-variant/80">
            {["React 19", "Radix", "Tailwind v4", "DTCG tokens", "shadcn ready"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <Icon name="check" size={12} /> {item}
              </span>
            ))}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 lg:px-8">
          <React.Suspense fallback={<div className="h-[600px] animate-pulse rounded-[var(--wui-radius-xl)] border border-outline-variant/60 bg-surface-container" />}>
            <MarketingDesktop />
          </React.Suspense>
          <p className="mt-3 text-center text-body-sm text-on-surface-variant">
            Interactive reference desktop · drag windows, switch workspaces, open the launcher.
          </p>
        </div>
      </section>

      <section className="border-y border-outline-variant/40 bg-surface-container-lowest">
        <div className="mx-auto grid w-full max-w-6xl gap-px bg-outline-variant/30 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["44 × 2", "semantic color roles"],
            ["18", "theme × density × effects combinations"],
            ["3", "independently usable layers"],
            ["88", "automated contrast checks"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1 bg-surface-container-lowest px-5 py-6">
              <span className="text-display-md text-on-surface tabular">{value}</span>
              <span className="text-body-sm text-on-surface-variant">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 lg:px-8">
        <div className="flex flex-col gap-2 pb-8">
          <p className="text-label font-medium uppercase tracking-[0.12em] text-primary">Why WUI</p>
          <h2 className="max-w-2xl text-display-md text-on-surface">
            The craft of a desktop, the ownership of shadcn.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col gap-2 rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest p-4"
            >
              <span className="grid size-8 place-items-center rounded-[var(--wui-radius-sm)] bg-primary-container/40 text-on-primary-container">
                <Icon name={feature.icon} size={18} />
              </span>
              <h3 className="pt-1 text-title-lg text-on-surface">{feature.title}</h3>
              <p className="text-body text-on-surface-variant">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-outline-variant/40 bg-surface-container-lowest">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col gap-4">
            <p className="text-label font-medium uppercase tracking-[0.12em] text-primary">Design system</p>
            <h2 className="text-display-md text-on-surface">Warmth, precision, speed.</h2>
            <p className="max-w-lg text-body-lg text-on-surface-variant">
              WUI synthesizes UmbrelOS spatial warmth, Linear interior precision, Raycast keyboard
              ergonomics and Linux windowing flexibility. Not a macOS clone. Not another SaaS
              dashboard.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm" iconRight="arrow_forward">
                <a href={`${import.meta.env.BASE_URL}docs/design-philosophy`}>Read the philosophy</a>
              </Button>
              <Button asChild variant="ghost" size="sm" icon="palette">
                <a href={`${import.meta.env.BASE_URL}docs/colors`}>Explore tokens</a>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              ["primary", "bg-primary text-on-primary"],
              ["surface", "bg-surface text-on-surface"],
              ["tertiary", "bg-tertiary text-on-tertiary"],
              ["success", "bg-success text-on-success"],
              ["warning", "bg-warning text-on-warning"],
              ["error", "bg-error text-on-error"],
            ].map(([label, className]) => (
              <div key={label} className={`docs-swatch flex h-20 flex-col justify-end rounded-[var(--wui-radius-md)] p-2 text-[11px] font-medium ${className}`}>
                {label}
              </div>
            ))}
            <div className="col-span-2 flex h-20 flex-col justify-between rounded-[var(--wui-radius-md)] border border-outline-variant/60 p-2.5 sm:col-span-3">
              <span className="text-label text-on-surface">Red Hat Text · Geist · Geist Mono</span>
              <span className="text-body-lg text-on-surface-variant">
                The quick brown fox jumps over 0123456789
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div className="flex flex-col gap-4">
          <p className="text-label font-medium uppercase tracking-[0.12em] text-primary">Compose</p>
          <h2 className="text-display-md text-on-surface">Your components. Your markup.</h2>
          <p className="max-w-lg text-body-lg text-on-surface-variant">
            WUI components are source-distributed and built on semantic tokens. Copy them from the
            registry, wrap them in your own product language, or use the desktop runtime as-is.
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-body text-on-surface-variant">
            {[
              "Semantic Tailwind utilities, not component-specific colors.",
              "Controlled and uncontrolled APIs where the platform expects both.",
              "No global reset, singleton state or required provider.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Icon name="check_circle" size={16} className="mt-0.5 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-low">
          <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 px-3 text-[11px] text-on-surface-variant">
            <Icon name="terminal" size={14} /> quick-start.tsx
          </div>
          <pre className="wui-scroll overflow-x-auto p-4 font-mono text-mono-md leading-5 text-on-surface">{`import { Button, CommandPalette } from "@wirtualize/wui"
import { Desktop } from "@wirtualize/wui-desktop"

export function Workspace() {
  return (
    <Desktop
      apps={apps}
      initialWindows={windows}
      defaultAppearance={{
        theme: "dark",
        density: "comfortable",
        effects: "rich",
      }}
    />
  )
}`}</pre>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[var(--wui-radius-xl)] border border-outline-variant/60 bg-surface-container-lowest p-8 text-center">
          <div className="docs-hero-glow pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative flex flex-col items-center gap-4">
            <h2 className="max-w-2xl text-display-md text-on-surface">
              Open the desktop. Break it. Rebuild it.
            </h2>
            <p className="max-w-lg text-body-lg text-on-surface-variant">
              The playground runs the real components with fixture applications. Every window,
              menu and shortcut is live.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild size="lg" icon="apps">
                <a href={`${import.meta.env.BASE_URL}playground`}>Launch playground</a>
              </Button>
              <Button asChild size="lg" variant="outline" icon="menu_book">
                <a href={`${import.meta.env.BASE_URL}docs/components`}>Browse components</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
