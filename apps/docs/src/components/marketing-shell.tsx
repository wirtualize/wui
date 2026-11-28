import * as React from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { Badge, Button, IconButton, cn } from "@wirtualize/wui"
import { useDocsAppearance } from "../lib/appearance"
import { flatGuideLinks, guideGroups } from "../lib/nav"
import { Brand, GithubLink, TopLink } from "./brand"

const REPO_URL = "https://github.com/wirtualize/wui"

const LazySearch = React.lazy(() => import("./marketing-search"))

export function MarketingHeader() {
  const { appearance, toggleTheme } = useDocsAppearance()
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [navOpen, setNavOpen] = React.useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-outline-variant/50 bg-background/80 px-4 backdrop-blur-xl lg:px-8">
        <Brand />
        <nav aria-label="Primary" className="ml-4 hidden items-center gap-1 md:flex">
          <TopLink href="/docs" label="Documentation" />
          <TopLink href="/docs/components" label="Components" />
          <TopLink href="/playground" label="Playground" />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              <span className="size-1.5 rounded-full bg-success" /> v0.1.0
            </a>
          </Button>
          <IconButton
            icon="search"
            label="Search documentation"
            size="icon-sm"
            onClick={() => setSearchOpen(true)}
          />
          <IconButton
            icon={appearance.theme === "dark" ? "light_mode" : "dark_mode"}
            label={appearance.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            size="icon-sm"
            onClick={toggleTheme}
          />
          <IconButton
            icon="menu"
            label="Open navigation"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setNavOpen(true)}
          />
          <GithubLink />
        </div>
      </header>
      {searchOpen ? (
        <React.Suspense fallback={null}>
          <LazySearch open={searchOpen} onOpenChange={setSearchOpen} />
        </React.Suspense>
      ) : null}
      {navOpen ? <MarketingMobileNav onClose={() => setNavOpen(false)} /> : null}
    </>
  )
}

function MarketingMobileNav({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-scrim/50" onClick={onClose} aria-hidden />
      <div className="wui-glass absolute inset-y-0 left-0 flex w-[min(320px,88vw)] flex-col overflow-hidden rounded-r-[var(--wui-radius-xl)]">
        <div className="flex h-16 items-center justify-between px-3">
          <Brand />
          <IconButton icon="close" label="Close navigation" size="icon-sm" onClick={onClose} />
        </div>
        <nav aria-label="Mobile navigation" className="wui-scroll flex flex-1 flex-col gap-4 overflow-y-auto px-2 pb-6">
          {guideGroups.slice(0, 3).map((group) => (
            <section key={group.title} className="flex flex-col gap-0.5">
              <h2 className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.1em] text-on-surface-variant">
                {group.title}
              </h2>
              {group.items.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  end={item.href === "/docs"}
                  className={({ isActive }) =>
                    cn(
                      "wui-focus flex min-h-8 items-center rounded-[var(--wui-radius-sm)] px-2 text-body",
                      isActive
                        ? "bg-primary-container font-medium text-on-primary-container"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                    )
                  }
                >
                  {item.title}
                </NavLink>
              ))}
            </section>
          ))}
          <section className="flex flex-col gap-0.5">
            <h2 className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.1em] text-on-surface-variant">
              Library
            </h2>
            <NavLink to="/docs/components" onClick={onClose} className="wui-focus flex min-h-8 items-center rounded-[var(--wui-radius-sm)] px-2 text-body text-on-surface-variant">
              All components
            </NavLink>
            <NavLink to="/playground" onClick={onClose} className="wui-focus flex min-h-8 items-center rounded-[var(--wui-radius-sm)] px-2 text-body text-on-surface-variant">
              Playground
            </NavLink>
          </section>
        </nav>
      </div>
    </div>
  )
}

export function MarketingLayout() {
  return (
    <div className="min-h-dvh bg-background">
      <MarketingHeader />
      <Outlet />
      <SiteFooter />
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-outline-variant/50 bg-surface-container-lowest">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="flex flex-col gap-3">
          <Brand />
          <p className="max-w-56 text-body-sm text-on-surface-variant">
            Desktop-grade React interfaces, design tokens and an optional window manager.
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm">MIT</Badge>
            <Badge variant="neutral" size="sm">Pre-release</Badge>
          </div>
        </div>
        <FooterColumn
          title="Product"
          links={[
            ["Components", "/docs/components"],
            ["Playground", "/playground"],
            ["Registry", "/docs/registry"],
            ["Changelog", "/docs/changelog"],
          ]}
        />
        <FooterColumn
          title="Learn"
          links={[
            ["Introduction", "/docs"],
            ["Installation", "/docs/installation"],
            ["Design tokens", "/docs/tokens"],
            ["Accessibility", "/docs/accessibility"],
          ]}
        />
        <FooterColumn
          title="Project"
          links={[
            ["GitHub", REPO_URL],
            ["Design specification", `${REPO_URL}/blob/main/DESIGN.md`],
            ["Contributing", "/docs/contributing"],
            ["Repository status", `${REPO_URL}/blob/main/STATUS.md`],
          ]}
        />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-outline-variant/40 px-4 py-4 text-[11px] text-on-surface-variant lg:px-8">
        <span>© 2026 Wirtualize. WUI is independent of Webtop and WebMachine.</span>
        <span>Red Hat Text · Geist · Material Symbols</span>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-label font-medium uppercase tracking-[0.1em] text-on-surface-variant">{title}</h2>
      {links.map(([label, href]) =>
        href.startsWith("http") ? (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="text-body text-on-surface-variant hover:text-on-surface">
            {label}
          </a>
        ) : (
          <NavLink key={label} to={href} className="text-body text-on-surface-variant hover:text-on-surface">
            {label}
          </NavLink>
        ),
      )}
    </div>
  )
}

export { flatGuideLinks }
export { useNavigate }
