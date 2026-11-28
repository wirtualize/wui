import type { FileItem } from "@wirtualize/wui"

/**
 * Fixture data for the documentation playground.
 *
 * Everything in this module is artificial demo content. It never represents a
 * real filesystem, process table or host telemetry stream.
 */

export const demoRootId = "home"

export interface DemoFile extends FileItem {
  parentId: string | null
  /** Plain-text preview content. Binary fixtures intentionally omit it. */
  content?: string
}

export const demoFiles: DemoFile[] = [
  {
    id: demoRootId,
    name: "Home",
    kind: "folder",
    parentId: null,
    modified: "Today, 09:42",
  },
  {
    id: "documents",
    name: "Documents",
    kind: "folder",
    parentId: demoRootId,
    modified: "Today, 09:42",
  },
  {
    id: "projects",
    name: "Projects",
    kind: "folder",
    parentId: demoRootId,
    modified: "Yesterday, 18:20",
  },
  {
    id: "images",
    name: "Images",
    kind: "folder",
    parentId: demoRootId,
    modified: "Yesterday, 14:05",
  },
  {
    id: "downloads",
    name: "Downloads",
    kind: "folder",
    parentId: demoRootId,
    modified: "Mon, 11:08",
  },
  {
    id: "music",
    name: "Music",
    kind: "folder",
    parentId: demoRootId,
    modified: "Sun, 20:31",
  },
  {
    id: "welcome",
    name: "welcome.md",
    kind: "file",
    mime: "text/markdown",
    size: 2840,
    modified: "Today, 09:42",
    parentId: demoRootId,
    content: `# Welcome to the WUI demo workspace

This folder is a fixture. Nothing here is read from, or written to, your device.

## Try the demo

- Double-click a folder to navigate into it.
- Double-click a text file to preview it in the inspector.
- Switch between grid and list views with the toolbar controls.
- Use the breadcrumb to jump back to a parent folder.

The Files app is a composition of FileBrowser, Sidebar, NavigationList and
InspectorPanel from @wirtualize/wui.`,
  },
  {
    id: "documents-design-notes",
    name: "design-notes.md",
    kind: "file",
    mime: "text/markdown",
    size: 8412,
    modified: "Today, 09:42",
    parentId: "documents",
    content: `# Design notes

## Surface hierarchy

1. Desktop wallpaper and workspace canvas.
2. Application interiors: crisp, near-opaque, one-pixel hairlines.
3. Desktop chrome: panel, dock and window headers.
4. Ephemeral overlays: launcher, menus and dialogs.

Keep translucency on the chrome. Application interiors stay readable.

## Open questions

- Should the inspector remember its width per app?
- Do we need a compact breadcrumb below 520px?
- Confirm the focus ring against the meadow wallpaper.

## Decision log

- 2026-11-18: Default density remains comfortable.
- 2026-11-21: Wallpaper tinting is opt-in under the rich effects profile.
- 2026-11-26: File previews use the read-only inspector surface.`,
  },
  {
    id: "documents-release-checklist",
    name: "release-checklist.txt",
    kind: "file",
    mime: "text/plain",
    size: 3120,
    modified: "Yesterday, 16:12",
    parentId: "documents",
    content: `WUI 0.1.0 release checklist

[ ] Run the token validator
[ ] Run the design validator
[ ] Typecheck every workspace package
[ ] Verify light and dark themes
[ ] Verify compact, comfortable and touch density
[ ] Check reduced-motion behaviour
[ ] Confirm keyboard access to every action
[ ] Review the demo fixture disclaimer

Notes
- Visual baselines need lead review before they change.
- Do not ship raw colours outside the token source.`,
  },
  {
    id: "documents-roadmap",
    name: "roadmap.md",
    kind: "file",
    mime: "text/markdown",
    size: 5730,
    modified: "Mon, 10:24",
    parentId: "documents",
    content: `# Roadmap excerpt

## Now

- Stabilise windowing primitives.
- Finish the component documentation playground.
- Audit focus order inside nested panes.

## Next

- Publish the shadcn registry.
- Add a configurable keymap editor.
- Document host integration boundaries.

## Later

- Optional workspace templates.
- Multi-desktop composition examples.`,
  },
  {
    id: "documents-budget",
    name: "budget.xlsx",
    kind: "file",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: 184320,
    modified: "Fri, 12:00",
    parentId: "documents",
  },
  {
    id: "documents-archive",
    name: "Archive",
    kind: "folder",
    parentId: "documents",
    modified: "Oct 30",
  },
  {
    id: "archive-notes",
    name: "notes-2025.txt",
    kind: "file",
    mime: "text/plain",
    size: 1290,
    modified: "Oct 30",
    parentId: "documents-archive",
    content: `Archived meeting notes

- Keep the desktop shell independent from WebMachine.
- Treat tokens as the single visual source of truth.
- Prefer visible alternatives over hidden shortcuts.`,
  },
  {
    id: "projects-wui",
    name: "wui",
    kind: "folder",
    parentId: "projects",
    modified: "Today, 08:15",
  },
  {
    id: "wui-design",
    name: "DESIGN.md",
    kind: "file",
    mime: "text/markdown",
    size: 36355,
    modified: "Today, 08:15",
    parentId: "projects-wui",
    content: `# Wirtualize WUI

A React-first desktop web UI design language.

## Principles

- Semantic tokens over raw values.
- Container-first application layouts.
- Keyboard-accessible actions with visible alternatives.
- Crisp interiors, expressive chrome.

Open the full document in the repository for the complete specification.`,
  },
  {
    id: "wui-tokens",
    name: "wui.tokens.json",
    kind: "file",
    mime: "application/json",
    size: 22480,
    modified: "Yesterday, 19:44",
    parentId: "projects-wui",
    content: `{
  "color": {
    "primary": { "$value": "{color.primary}", "$type": "color" },
    "surface": { "$value": "{color.surface}", "$type": "color" }
  },
  "radius": {
    "default": { "$value": "10px", "$type": "dimension" }
  }
}`,
  },
  {
    id: "wui-app",
    name: "app.tsx",
    kind: "file",
    mime: "text/typescript",
    size: 9640,
    modified: "Yesterday, 19:40",
    parentId: "projects-wui",
    content: `import { AppLayout, AppHeader, StatusBar } from "@wirtualize/wui"

export function ExampleApp() {
  return (
    <AppLayout
      header={<AppHeader title="Example" subtitle="Demo workspace" />}
      statusBar={<StatusBar>Ready</StatusBar>}
    >
      <div className="p-4 text-body text-on-surface-variant">
        Application interior
      </div>
    </AppLayout>
  )
}`,
  },
  {
    id: "projects-webmachine",
    name: "webmachine",
    kind: "folder",
    parentId: "projects",
    modified: "Mon, 09:10",
  },
  {
    id: "webmachine-notes",
    name: "integration-notes.md",
    kind: "file",
    mime: "text/markdown",
    size: 4710,
    modified: "Mon, 09:10",
    parentId: "projects-webmachine",
    content: `# Host integration notes

WUI owns presentation and desktop state. The host owns the guest surface,
network policy and any operating-system integration.

Keep the boundary explicit:

- No host imports inside component packages.
- Fixture data in documentation demos.
- Persistence adapters are supplied by the embedding application.`,
  },
  {
    id: "projects-prototype",
    name: "desktop-prototype.fig",
    kind: "file",
    mime: "application/octet-stream",
    size: 4718592,
    modified: "Thu, 15:32",
    parentId: "projects",
  },
  {
    id: "images-aurora",
    name: "aurora-wallpaper.png",
    kind: "file",
    mime: "image/png",
    size: 2516582,
    modified: "Yesterday, 14:05",
    parentId: "images",
  },
  {
    id: "images-desktop-preview",
    name: "desktop-preview.png",
    kind: "file",
    mime: "image/png",
    size: 1300234,
    modified: "Yesterday, 13:52",
    parentId: "images",
  },
  {
    id: "images-meadow",
    name: "meadow-study.jpg",
    kind: "file",
    mime: "image/jpeg",
    size: 884736,
    modified: "Sun, 17:18",
    parentId: "images",
  },
  {
    id: "images-icon-sheet",
    name: "icon-sheet.svg",
    kind: "file",
    mime: "image/svg+xml",
    size: 62720,
    modified: "Fri, 11:26",
    parentId: "images",
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
</svg>`,
  },
  {
    id: "downloads-wui",
    name: "wui-0.1.0.tgz",
    kind: "file",
    mime: "application/gzip",
    size: 734003,
    modified: "Mon, 11:08",
    parentId: "downloads",
  },
  {
    id: "downloads-invoice",
    name: "invoice-0426.pdf",
    kind: "file",
    mime: "application/pdf",
    size: 246784,
    modified: "Fri, 09:03",
    parentId: "downloads",
  },
  {
    id: "downloads-screenshot",
    name: "screenshot-demo.png",
    kind: "file",
    mime: "image/png",
    size: 1887436,
    modified: "Thu, 16:47",
    parentId: "downloads",
  },
  {
    id: "music-morning",
    name: "morning-drive.mp3",
    kind: "file",
    mime: "audio/mpeg",
    size: 5242880,
    modified: "Sun, 20:31",
    parentId: "music",
  },
  {
    id: "music-focus",
    name: "focus-loop.flac",
    kind: "file",
    mime: "audio/flac",
    size: 41943040,
    modified: "Sun, 20:26",
    parentId: "music",
  },
  {
    id: "music-playlist",
    name: "workspace-playlist.m3u",
    kind: "file",
    mime: "audio/x-mpegurl",
    size: 860,
    modified: "Sun, 20:30",
    parentId: "music",
    content: `# EXTM3U
morning-drive.mp3
focus-loop.flac
`,
  },
]

export const findDemoFile = (id: string): DemoFile | undefined =>
  demoFiles.find((file) => file.id === id)

export const listDemoFolder = (parentId: string): DemoFile[] =>
  demoFiles.filter((file) => file.parentId === parentId)

/** Breadcrumb path from the synthetic Home folder down to `folderId`. */
export const getDemoPath = (folderId: string): DemoFile[] => {
  const path: DemoFile[] = []
  let current = findDemoFile(folderId)
  const seen = new Set<string>()
  while (current && !seen.has(current.id)) {
    seen.add(current.id)
    path.unshift(current)
    current = current.parentId ? findDemoFile(current.parentId) : undefined
  }
  return path
}

export const isPreviewable = (file: DemoFile): boolean =>
  Boolean(file.content) ||
  (file.mime?.startsWith("text/") ?? false) ||
  file.mime === "application/json"

// ------------------------------------------------------------------ editor

export interface DemoDocument {
  id: string
  name: string
  language: string
  content: string
}

export const demoDocuments: DemoDocument[] = [
  {
    id: "design-notes",
    name: "design-notes.md",
    language: "Markdown",
    content: `# Design notes

## Surface hierarchy

1. Desktop wallpaper and workspace canvas.
2. Application interiors: crisp, near-opaque, one-pixel hairlines.
3. Desktop chrome: panel, dock and window headers.
4. Ephemeral overlays: launcher, menus and dialogs.

Keep translucency on the chrome. Application interiors stay readable.

## Open questions

- Should the inspector remember its width per app?
- Do we need a compact breadcrumb below 520px?
- Confirm the focus ring against the meadow wallpaper.

## Decision log

- 2026-11-18: Default density remains comfortable.
- 2026-11-21: Wallpaper tinting is opt-in under the rich effects profile.
- 2026-11-26: File previews use the read-only inspector surface.
`,
  },
  {
    id: "release-checklist",
    name: "release-checklist.txt",
    language: "Plain text",
    content: `WUI 0.1.0 release checklist

[ ] Run the token validator
[ ] Run the design validator
[ ] Typecheck every workspace package
[ ] Verify light and dark themes
[ ] Verify compact, comfortable and touch density
[ ] Check reduced-motion behaviour
[ ] Confirm keyboard access to every action
[ ] Review the demo fixture disclaimer

Notes
- Visual baselines need lead review before they change.
- Do not ship raw colours outside the token source.
`,
  },
  {
    id: "tokens",
    name: "tokens.json",
    language: "JSON",
    content: `{
  "color": {
    "primary": { "$value": "{color.primary}", "$type": "color" },
    "surface": { "$value": "{color.surface}", "$type": "color" }
  },
  "radius": {
    "default": { "$value": "10px", "$type": "dimension" }
  },
  "spacing": {
    "gutter-sm": { "$value": "8px", "$type": "dimension" }
  }
}
`,
  },
]

// ----------------------------------------------------------------- monitor

export interface DemoProcess {
  id: string
  name: string
  user: string
  baseCpu: number
  memoryMb: number
  status: "Running" | "Sleeping" | "Waiting"
}

export type DemoProcessStatus = DemoProcess["status"]

export const demoProcesses: DemoProcess[] = [
  {
    id: "proc-1",
    name: "wui-desktop",
    user: "demo",
    baseCpu: 12.4,
    memoryMb: 184,
    status: "Running",
  },
  {
    id: "proc-2",
    name: "window-manager",
    user: "demo",
    baseCpu: 7.2,
    memoryMb: 96,
    status: "Running",
  },
  { id: "proc-3", name: "files", user: "demo", baseCpu: 3.1, memoryMb: 72, status: "Running" },
  { id: "proc-4", name: "monitor", user: "demo", baseCpu: 5.8, memoryMb: 64, status: "Running" },
  { id: "proc-5", name: "terminal", user: "demo", baseCpu: 0.8, memoryMb: 38, status: "Sleeping" },
  { id: "proc-6", name: "editor", user: "demo", baseCpu: 1.4, memoryMb: 54, status: "Sleeping" },
  {
    id: "proc-7",
    name: "theme-service",
    user: "system",
    baseCpu: 0.6,
    memoryMb: 28,
    status: "Sleeping",
  },
  {
    id: "proc-8",
    name: "demo-agent",
    user: "system",
    baseCpu: 0.2,
    memoryMb: 18,
    status: "Waiting",
  },
]

export interface TelemetryFixture {
  cpu: number[]
  gpu: number[]
  memory: number[]
}

export const initialTelemetry: TelemetryFixture = {
  cpu: [
    18, 21, 24, 19, 23, 28, 34, 31, 27, 25, 29, 36, 42, 38, 33, 30, 27, 24, 26, 31, 37, 41, 39, 35,
    32, 29, 26, 23, 21, 24,
  ],
  gpu: [
    26, 24, 28, 31, 30, 34, 38, 36, 33, 29, 27, 31, 35, 39, 37, 34, 32, 30, 33, 36, 40, 43, 41, 38,
    35, 32, 30, 28, 27, 29,
  ],
  memory: [
    42, 42, 43, 43, 44, 44, 45, 45, 46, 46, 47, 47, 48, 48, 49, 49, 50, 50, 51, 51, 52, 52, 53, 53,
    54, 54, 55, 55, 56, 56,
  ],
}
