# Roadmap

Directional milestones. Reorder only with technical evidence recorded in
`STATUS.md`.

## Phase 0 — Foundation ✅

- [x] Read `DESIGN.md`; confirm reference screens/components are absent.
- [x] Establish pnpm workspace, strict TypeScript, Vite, Tailwind v4, Vitest,
  Playwright foundation.
- [x] DTCG token source, generated CSS/TS, light/dark themes.
- [x] Compact/Comfortable/Touch density and Rich/Balanced/Performance effects.
- [x] shadcn token bridge and `validate-tokens` / `validate-design`.
- [x] Persistent engineering documentation.

## Phase 1 — Canonical reference desktop

- [x] Token-derived wallpapers, system panel, dock, window chrome.
- [x] Windows with focus, stacking, move, resize, minimize, maximize, snap.
- [x] File manager, settings, command launcher, notifications, control center.
- [x] Light/dark and all density/effects profiles available at runtime.
- [x] Capture a provisional 6-combination canonical screenshot set (`artifacts/reference/`).
- [ ] Lead/owner review of replacement reference baselines (original Stitch screens absent).
- [ ] Full 18-combination matrix in CI.

## Phase 2 — Component foundations

- [x] Button/IconButton, Input/Textarea/SearchInput, Select/Combobox,
  Checkbox/Radio/Switch/Slider, Badge/Kbd/Separator/Progress/Skeleton/Avatar,
  ScrollArea, Tabs, Accordion, Dialog/AlertDialog/Sheet, Popover,
  DropdownMenu/ContextMenu, CommandPalette, Toast.
- [ ] Add Menu bar (in-window application menu), Calendar, DatePicker.
- [ ] Component-level Storybook or isolated gallery (optional internal aid).

## Phase 3 — Desktop application components

- [x] AppLayout/AppHeader/Toolbar/Sidebar/NavigationList/Inspector/StatusBar.
- [x] SplitPane/ResizablePanel, Breadcrumbs, DataTable, ListView, TreeView,
  FileGrid, FileBrowser, PropertyGrid, Settings, EmptyState,
  KeyboardShortcut, SearchResults, TerminalView, ApplicationIcon.
- [ ] Virtualized ListView/DataTable for 10k+ rows.
- [ ] Drag-and-drop file grid with keyboard alternative.

## Phase 4 — Desktop and window management

- [x] Headless store, multiple instances, persistence, snap zones, column tiling,
  workspaces, modal windows, task switcher, session restore.
- [x] Visible window menu with snap zones, fullscreen and workspace actions.
- [ ] Shared-edge splitters between snapped windows.
- [ ] Window hover previews in dock.
- [ ] Workspace overview with animated transitions.
- [ ] Focus restoration policy across workspace switches.

## Phase 5 — Advanced interaction quality

- [x] Touch density support, reduced motion, forced colors, high contrast.
- [x] Browser-aware keymap and visible alternatives.
- [x] axe-core Playwright coverage on docs and playground surfaces.
- [ ] Coarse-pointer automatic density detection at host boundary.
- [ ] Controller/D-pad spatial navigation.
- [ ] RTL audit and logical-property cleanup.
- [ ] Interruptible window transitions and workspace gesture transitions.

## Phase 6 — Distribution

- [x] Registry generator and static registry assets.
- [x] Validate `shadcn add` in a clean consumer project (`button`, `file-browser`) with TypeScript checks.
- [ ] Publish `@wirtualize/wui*` after package-name/permission verification.
- [ ] Independent-consumer theming and tree-shaking report.
- [x] GitHub Pages deployment verified live at https://wirtualize.github.io/wui/.

## Continuous

- [ ] Establish reference hardware and committed performance baselines.
- [ ] Full visual regression matrix in CI.
- [ ] Independent design review of each component group.
- [ ] Expand documentation examples and interaction recordings.
