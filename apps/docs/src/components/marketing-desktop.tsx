import * as React from "react"
import {
  Badge,
  Icon,
  Separator,
  Switch,
  type IconName,
} from "@wirtualize/wui"
import { Desktop, useDesktop, useDesktopState, type DesktopApp } from "@wirtualize/wui-desktop"
import { useDocsAppearance } from "../lib/appearance"

function FilesPreview() {
  const files = [
    ["Design", "folder"],
    ["Engineering", "folder"],
    ["Research", "folder"],
    ["tokens.json", "data_object"],
    ["window.tsx", "code"],
    ["shot.png", "image"],
  ]
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 px-3">
        <Icon name="folder" size={16} className="text-tertiary" />
        <span className="text-body text-on-surface">Project Atlas</span>
        <Badge variant="success" dot className="ml-auto">Synced</Badge>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-1 p-3">
        {files.map(([name, icon], index) => (
          <div
            key={name}
            className={`flex flex-col items-center gap-1.5 rounded-[var(--wui-radius-sm)] p-2 text-center ${
              index === 0 ? "bg-primary-container/50" : ""
            }`}
          >
            <Icon name={icon as IconName} size={28} className={icon === "folder" ? "text-tertiary" : "text-on-surface-variant"} />
            <span className="line-clamp-1 text-[11px] text-on-surface">{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsPreview() {
  const { appearance, setAppearance } = useDesktop()
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div>
        <h3 className="text-headline-md text-on-surface">Appearance</h3>
        <p className="text-body-sm text-on-surface-variant">Scoped to this desktop instance.</p>
      </div>
      <div className="flex flex-col gap-1">
        {[
          ["light", "Light", "light_mode"],
          ["dark", "Dark", "dark_mode"],
        ].map(([value, label, icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => setAppearance({ theme: value as "light" | "dark" })}
            aria-pressed={appearance.theme === value}
            className={`flex h-9 items-center gap-2 rounded-[var(--wui-radius-sm)] border px-2.5 text-left text-body ${
              appearance.theme === value
                ? "border-primary/40 bg-primary-container/30 text-on-surface"
                : "border-transparent text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            <Icon name={icon!} size={16} />
            {label}
            {appearance.theme === value ? <Icon name="check" size={16} className="ml-auto" /> : null}
          </button>
        ))}
      </div>
      <Separator />
      <label className="flex items-center justify-between gap-3 text-body text-on-surface">
        Rich effects
        <Switch
          checked={appearance.effects === "rich"}
          onCheckedChange={(checked) => setAppearance({ effects: checked ? "rich" : "performance" })}
          aria-label="Rich effects"
        />
      </label>
      <label className="flex items-center justify-between gap-3 text-body text-on-surface">
        Touch density
        <Switch
          checked={appearance.density === "touch"}
          onCheckedChange={(checked) => setAppearance({ density: checked ? "touch" : "comfortable" })}
          aria-label="Touch density"
        />
      </label>
    </div>
  )
}

function NotesPreview() {
  const state = useDesktopState()
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <h3 className="text-headline-md text-on-surface">Notes</h3>
      <p className="text-body text-on-surface-variant">
        Windows host arbitrary React content. This preview is running the real WUI desktop,
        not a screenshot.
      </p>
      <div className="rounded-[var(--wui-radius-sm)] border border-outline-variant/50 bg-surface-container/40 p-2.5 text-mono-sm text-on-surface-variant">
        <p>{state.windows.length} windows · workspace {state.workspaces.find((w) => w.id === state.activeWorkspaceId)?.name}</p>
        <p>Focus: {state.focusedWindowId ? "window" : "none"}</p>
      </div>
    </div>
  )
}

const marketingApps: DesktopApp[] = [
  {
    id: "files",
    name: "Files",
    icon: "folder",
    tone: "tertiary",
    category: "Work",
    defaultSize: { width: 640, height: 380 },
    component: FilesPreview,
  },
  {
    id: "settings",
    name: "Settings",
    icon: "settings",
    tone: "primary",
    category: "System",
    singleton: true,
    defaultSize: { width: 500, height: 400 },
    component: SettingsPreview,
  },
  {
    id: "notes",
    name: "Notes",
    icon: "edit_note",
    tone: "secondary",
    category: "Work",
    defaultSize: { width: 420, height: 320 },
    component: NotesPreview,
  },
]

export function MarketingDesktop() {
  const { appearance } = useDocsAppearance()
  return (
    <div className="relative overflow-hidden rounded-[var(--wui-radius-xl)] border border-outline-variant/60 shadow-[var(--wui-shadow-window)]">
      <div className="flex h-9 items-center gap-2 border-b border-outline-variant/50 bg-surface-container/80 px-3">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-error/70" />
          <span className="size-2 rounded-full bg-warning/70" />
          <span className="size-2 rounded-full bg-success/70" />
        </span>
        <span className="mx-auto flex h-5 items-center rounded-sm bg-surface-container-lowest px-3 font-mono text-[10px] text-on-surface-variant">
          wui://desktop
        </span>
        <Badge variant="success" dot size="sm">Live</Badge>
      </div>
      <div className="h-[560px]">
        <Desktop
          apps={marketingApps}
          initialWindows={[
            {
              appId: "files",
              title: "Files — Project Atlas",
              icon: "folder",
              geometry: { x: 84, y: 52, width: 600, height: 350 },
            },
            {
              appId: "notes",
              title: "Notes",
              icon: "edit_note",
              geometry: { x: 560, y: 210, width: 390, height: 260 },
            },
            {
              appId: "settings",
              title: "Settings — Appearance",
              icon: "settings",
              geometry: { x: 250, y: 130, width: 520, height: 360 },
            },
          ]}
          appearance={{ theme: appearance.theme, density: appearance.density, effects: appearance.effects }}
          enableShortcuts={false}
          showContextMenu={false}
        />
      </div>
    </div>
  )
}


export default MarketingDesktop
