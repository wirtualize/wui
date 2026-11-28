import * as React from "react"
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import {
  Badge,
  CommandPalette,
  Icon,
  IconButton,
  Kbd,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
  Switch,
  cn,
  type CommandItem,
} from "@wirtualize/wui"
import { useDocsAppearance } from "../lib/appearance"
import { componentDocs, groupedComponents } from "../lib/catalog"
import { flatGuideLinks, guideGroups } from "../lib/nav"
import { Brand, GithubLink } from "./brand"

const REPO_URL = "https://github.com/wirtualize/wui"

function AppearanceMenu() {
  const { appearance, setAppearance } = useDocsAppearance()
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton icon="tune" label="Documentation appearance" size="icon-sm" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3">
        <div className="flex flex-col gap-3">
          <div>
            <p className="pb-1.5 text-label font-medium text-on-surface-variant">Theme</p>
            <div className="grid grid-cols-3 gap-1 rounded-[var(--wui-radius-default)] bg-surface-container/60 p-1">
              {[
                { value: "light", label: "Light", icon: "light_mode" },
                { value: "dark", label: "Dark", icon: "dark_mode" },
                { value: "system", label: "System", icon: "brightness_auto" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setAppearance({ theme: option.value as "light" | "dark" | "system" })}
                  aria-pressed={appearance.theme === option.value}
                  className={cn(
                    "wui-focus flex h-8 items-center justify-center gap-1 rounded-[var(--wui-radius-sm)] text-label",
                    appearance.theme === option.value
                      ? "bg-surface-lowest text-on-surface shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  <Icon name={option.icon} size={14} />
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="pb-1.5 text-label font-medium text-on-surface-variant">Density</p>
            <div className="grid grid-cols-3 gap-1 rounded-[var(--wui-radius-default)] bg-surface-container/60 p-1">
              {(["compact", "comfortable", "touch"] as const).map((density) => (
                <button
                  key={density}
                  type="button"
                  onClick={() => setAppearance({ density })}
                  aria-pressed={appearance.density === density}
                  className={cn(
                    "wui-focus h-8 rounded-[var(--wui-radius-sm)] text-label capitalize",
                    appearance.density === density
                      ? "bg-surface-lowest text-on-surface shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {density}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="pb-1.5 text-label font-medium text-on-surface-variant">Visual effects</p>
            <div className="flex flex-col gap-1">
              {[
                { value: "rich", label: "Rich", description: "Layered glass, full motion" },
                { value: "balanced", label: "Balanced", description: "Lighter blur, standard motion" },
                { value: "performance", label: "Performance", description: "Opaque chrome, instant motion" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setAppearance({ effects: option.value as "rich" | "balanced" | "performance" })
                  }
                  aria-pressed={appearance.effects === option.value}
                  className={cn(
                    "wui-focus flex flex-col rounded-[var(--wui-radius-sm)] border px-2 py-1.5 text-left",
                    appearance.effects === option.value
                      ? "border-primary/40 bg-primary-container/30"
                      : "border-transparent hover:bg-surface-container/70",
                  )}
                >
                  <span className="text-body text-on-surface">{option.label}</span>
                  <span className="text-body-sm text-on-surface-variant">{option.description}</span>
                </button>
              ))}
            </div>
          </div>
          <Separator />
          <label className="flex items-center justify-between gap-3">
            <span className="text-body text-on-surface">High contrast</span>
            <Switch
              checked={appearance.contrast === "high"}
              onCheckedChange={(checked) => setAppearance({ contrast: checked ? "high" : "normal" })}
              aria-label="High contrast"
            />
          </label>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function useDocsSearch() {
  const [open, setOpen] = React.useState(false)
  const navigate = useNavigate()

  React.useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-slot="desktop"]')) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    document.addEventListener("keydown", listener)
    return () => document.removeEventListener("keydown", listener)
  }, [])

  const items: CommandItem[] = React.useMemo(
    () => [
      ...flatGuideLinks.map((link) => ({
        id: link.href,
        label: link.title,
        description: link.description,
        category: "Guides",
        icon: "menu_book",
        keywords: [link.href],
        onSelect: () => navigate(link.href),
      })),
      ...componentDocs.map((component) => ({
        id: `component-${component.slug}`,
        label: component.title,
        description: component.description,
        category: "Components",
        icon: "widgets",
        keywords: [component.category, component.slug],
        onSelect: () => navigate(`/docs/components/${component.slug}`),
      })),
    ],
    [navigate],
  )

  return { open, setOpen, items }
}

function DocsHeader() {
  const { appearance, toggleTheme } = useDocsAppearance()
  const search = useDocsSearch()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-outline-variant/60 bg-surface/85 px-3 backdrop-blur-xl lg:px-4">
        <div className="flex items-center gap-2 lg:w-[232px]">
          <IconButton
            icon="menu"
            label="Open documentation navigation"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
          />
          <Brand />
        </div>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <TopLink href="/docs" label="Docs" />
          <TopLink href="/docs/components" label="Components" />
          <TopLink href="/playground" label="Playground" />
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => search.setOpen(true)}
            className="wui-focus hidden h-8 w-56 items-center gap-2 rounded-[var(--wui-radius-sm)] border border-outline-variant/70 bg-surface-container/40 px-2.5 text-left text-body-sm text-on-surface-variant hover:bg-surface-container sm:flex"
          >
            <Icon name="search" size={16} />
            <span className="flex-1">Search documentation…</span>
            <Kbd>Ctrl K</Kbd>
          </button>
          <IconButton
            icon="search"
            label="Search documentation"
            size="icon-sm"
            className="sm:hidden"
            onClick={() => search.setOpen(true)}
          />
          <IconButton
            icon={appearance.theme === "dark" ? "light_mode" : "dark_mode"}
            label={appearance.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            size="icon-sm"
            onClick={toggleTheme}
          />
          <AppearanceMenu />
          <GithubLink />
        </div>
      </header>
      <CommandPalette
        open={search.open}
        onOpenChange={search.setOpen}
        items={search.items}
        placeholder="Search guides and components…"
        label="Documentation search"
      />
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-scrim/50" onClick={() => setMobileOpen(false)} aria-hidden />
          <div className="wui-glass absolute inset-y-0 left-0 flex w-[min(320px,88vw)] flex-col overflow-hidden rounded-r-[var(--wui-radius-xl)]">
            <div className="flex h-14 items-center justify-between px-3">
              <Brand />
              <IconButton icon="close" label="Close navigation" size="icon-sm" onClick={() => setMobileOpen(false)} />
            </div>
            <div className="wui-scroll flex-1 overflow-y-auto px-2 pb-6">
              <DocsSidebarContent onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

function TopLink({ href, label }: { href: string; label: string }) {
  return (
    <NavLink
      to={href}
      end={href === "/docs"}
      className={({ isActive }) =>
        cn(
          "wui-focus flex h-8 items-center rounded-[var(--wui-radius-sm)] px-2.5 text-label font-medium",
          isActive ? "bg-surface-container text-on-surface" : "text-on-surface-variant hover:text-on-surface",
        )
      }
    >
      {label}
    </NavLink>
  )
}

function SidebarLink({ href, title, onNavigate }: { href: string; title: string; onNavigate?: () => void }) {
  return (
    <NavLink
      to={href}
      end={href === "/docs"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "wui-focus flex min-h-7 items-center rounded-[var(--wui-radius-sm)] px-2 text-body",
          isActive
            ? "bg-primary-container font-medium text-on-primary-container"
            : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
        )
      }
    >
      {title}
    </NavLink>
  )
}

function DocsSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation()
  const inComponents = location.pathname.startsWith("/docs/components")
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-4 pt-3">
      {guideGroups.map((group) => (
        <section key={group.title} className="flex flex-col gap-0.5">
          <h2 className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.1em] text-on-surface-variant/80">
            {group.title}
          </h2>
          {group.items.map((item) => (
            <SidebarLink key={item.href} href={item.href} title={item.title} onNavigate={onNavigate} />
          ))}
        </section>
      ))}
      <section className="flex flex-col gap-1">
        <h2 className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.1em] text-on-surface-variant/80">
          Components
        </h2>
        <SidebarLink href="/docs/components" title="All components" onNavigate={onNavigate} />
        {inComponents
          ? groupedComponents.map((group) => (
              <div key={group.category} className="flex flex-col gap-0.5 pb-1">
                <p className="px-2 pt-1.5 text-[11px] font-medium text-on-surface-variant">{group.category}</p>
                {group.components.map((component) => (
                  <SidebarLink
                    key={component.slug}
                    href={`/docs/components/${component.slug}`}
                    title={component.title}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            ))
          : null}
      </section>
      <div className="mt-2 flex items-center justify-between px-2 pb-4 text-[11px] text-on-surface-variant">
        <Badge variant="outline" size="sm">v0.1.0</Badge>
        <span>Pre-release</span>
      </div>
    </nav>
  )
}

function DocsFooter() {
  return (
    <footer className="mt-12 flex flex-col gap-3 border-t border-outline-variant/50 py-6 text-body-sm text-on-surface-variant">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>Wirtualize WUI · MIT · Built for desktop-grade web interfaces.</p>
        <div className="flex items-center gap-3">
          <a className="hover:text-on-surface" href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
          <a className="hover:text-on-surface" href={`${REPO_URL}/blob/main/DESIGN.md`} target="_blank" rel="noreferrer">Design spec</a>
          <NavLink className="hover:text-on-surface" to="/docs/contributing">Contributing</NavLink>
        </div>
      </div>
    </footer>
  )
}

export function DocsLayout() {
  const { pathname } = useLocation()
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [pathname])
  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#docs-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-on-primary"
      >
        Skip to content
      </a>
      <DocsHeader />
      <div className="mx-auto flex w-full max-w-[1440px]">
        <aside className="docs-no-print sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[232px] shrink-0 overflow-y-auto border-r border-outline-variant/50 px-2 lg:block">
          <DocsSidebarContent />
        </aside>
        <main id="docs-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-[860px]">
            <React.Suspense fallback={<DocsPageSkeleton />}>
              <Outlet />
            </React.Suspense>
            <DocsFooter />
          </div>
        </main>
      </div>
    </div>
  )
}

function DocsPageSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-4" aria-busy="true" aria-label="Loading documentation page">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-container" />
      <div className="h-10 w-2/3 animate-pulse rounded bg-surface-container" />
      <div className="h-4 w-full animate-pulse rounded bg-surface-container" />
      <div className="h-4 w-5/6 animate-pulse rounded bg-surface-container" />
      <div className="h-40 w-full animate-pulse rounded-[var(--wui-radius-lg)] bg-surface-container" />
    </div>
  )
}
