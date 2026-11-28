import * as React from "react"
import { Link } from "react-router-dom"
import {
  Badge,
  Button,
  Icon,
  IconButton,
  Kbd,
  ToastProvider,
  cn,
} from "@wirtualize/wui"
import { Desktop } from "@wirtualize/wui-desktop"
import { useDocsAppearance } from "../lib/appearance"
import { playgroundApps } from "../playground/playground-apps"

const SESSION_KEYS = ["wui-playground:session", "wui-playground:appearance"]

export default function PlaygroundPage() {
  const { appearance, setAppearance, toggleTheme } = useDocsAppearance()
  const [sessionKey, setSessionKey] = React.useState(0)
  React.useEffect(() => {
    document.title = "Playground — Wirtualize WUI"
  }, [])

  const reset = () => {
    for (const key of SESSION_KEYS) {
      try {
        window.localStorage.removeItem(key)
      } catch {
        /* private mode */
      }
    }
    setSessionKey((value) => value + 1)
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-outline-variant/60 bg-surface-container-lowest px-3">
        <Link to="/" className="wui-focus flex items-center gap-2 rounded-sm" aria-label="Back to WUI home">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={22} height={22} />
          <span className="text-title font-semibold text-on-surface">WUI</span>
        </Link>
        <Badge variant="outline" size="sm">Playground</Badge>
        <span className="hidden items-center gap-1.5 text-body-sm text-on-surface-variant sm:flex">
          <Icon name="info" size={14} />
          Fixture applications · no host OS access
        </span>
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-1 hidden items-center gap-1 text-body-sm text-on-surface-variant md:flex">
            Launcher <Kbd>Ctrl</Kbd><Kbd>K</Kbd>
          </span>
          <IconButton
            icon={appearance.theme === "dark" ? "light_mode" : "dark_mode"}
            label="Toggle theme"
            size="icon-sm"
            onClick={toggleTheme}
          />
          <IconButton
            icon="restart_alt"
            label="Reset desktop session"
            size="icon-sm"
            onClick={reset}
          />
          <Button asChild size="sm" variant="ghost" icon="arrow_back">
            <Link to="/docs">Documentation</Link>
          </Button>
        </div>
      </header>
      {/*
        The appearance passed here is intentionally controlled by the docs shell so
        theme controls and the playground stay in sync. Desktop-level changes flow
        back through onAppearanceChange.
      */}
      <div className="min-h-0 flex-1">
        <ToastProvider>
          <Desktop
            key={sessionKey}
            apps={playgroundApps}
            initialWindows={[
              {
                appId: "files",
                title: "Files — Home",
                icon: "folder",
                geometry: { x: 72, y: 40, width: 760, height: 460 },
              },
              {
                appId: "monitor",
                title: "System monitor (demo)",
                icon: "monitoring",
                geometry: { x: 520, y: 170, width: 680, height: 380 },
              },
            ]}
            workspaceCount={4}
            appearance={appearance}
            onAppearanceChange={(next) => {
              setAppearance(next)
            }}
            persistence={{ key: "wui-playground" }}
            autoFocus
            className={cn("h-full w-full")}
          />
        </ToastProvider>
      </div>
      <a
        href="#playground-help"
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:left-2 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-on-primary"
      >
        Playground keyboard help
      </a>
      <div id="playground-help" className="sr-only">
        Use Control K or Alt Space for the launcher. Alt Shift Q closes the active window. Alt 1 to
        9 switch workspaces. Arrow keys move between workspace pills. All actions have visible
        buttons in the panel, dock and window headers.
      </div>
    </div>
  )
}
