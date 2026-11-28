# Interactions

## Window model

Each window header exposes a visible action menu. Portaled menus and popovers
bubble through the React tree; drag handling ignores pointers that start outside
the header DOM so menu interactions are never captured as drags.

Windows are `normal`, `minimized`, `maximized`, `snapped`, `tiled` or
`fullscreen`. Each window retains `restoreGeometry` when entering a constrained
mode. Dragging a constrained window restores its free geometry under the pointer
before moving.

- Focus raises the window to `nextZIndex` and sets `focusedWindowId`.
- Closing a focused window focuses the topmost remaining window in the workspace.
- Modal windows carry `parentWindowId`; a scrim isolates the workspace and the
  window is announced with `aria-modal`.
- Minimized windows remain mounted (inert) to preserve application state.
- Window content is arbitrary React. Hosts can render external guest surfaces
  inside a window without WUI knowing about the guest system.

## Direct manipulation

- Pointer gestures use pointer capture on the header or resize edge.
- Geometry updates are coalesced with `requestAnimationFrame`; React state is
  updated at most once per frame.
- The store is committed once on pointer-up, not on every frame.
- Windows are positioned with `translate3d`; dragging never uses CSS
  transitions or `transition-all`.
- Resize honors minimum sizes (320×200) and canvas bounds.
- While dragging near an edge or corner, a snap preview renders beneath the
  window using the same geometry function the commit uses.

## Snapping and tiling

Zones: halves, thirds, two-thirds, quadrants, top/bottom halves and maximize.
Snap geometry preserves an 8px gap from the workspace edge and between shared
edges. Automatic tiling (per workspace) uses equal columns with the same gap and
a 12px window radius. Disabling tiling restores each window's free geometry.

## Workspaces

- Workspaces are ordered, named and independent.
- A workspace can enable automatic tiling; enabling captures current free
  geometry as restore geometry.
- Switching workspace focuses the topmost window in the target workspace.
- The panel exposes numeric workspace pills with running-window dots and a
  visible “Create workspace” action.

## Keyboard

Defaults are documented in `DESIGN.md`. WUI dispatches only events inside the
owning desktop root. Inputs, textareas, selects and contenteditable surfaces are
protected: unmodified keys never trigger desktop actions, and only the command
launcher and dismiss actions are allowed inside editable fields.

| Action | Binding | Visible alternative |
| --- | --- | --- |
| Launcher | `Mod+K`, `Alt+Space` | Dock launcher, panel search |
| Close window | `Alt+Shift+Q` | Window close control |
| Snap left/right | `Alt+[` / `Alt+]` | Window menu → Snap to |
| Maximize | `Alt+Enter` | Window max control / header double-click |
| Fullscreen | `Alt+Shift+F` | Window menu → Enter fullscreen |
| Switch window | `Alt+/` | Dock, task switcher |
| Workspaces | `Alt+1..9` | Workspace pills |

Browsers may intercept any chord. WUI does not use `navigator.keyboard.lock()`
by default and never claims reserved browser shortcuts are capturable.

## Focus and overlays

- Radix primitives provide focus trapping, dismissal and restoration for
  dialogs, menus, popovers, selects and toasts.
- Window focus is visual and stateful; WUI does not globally trap focus inside
  ordinary windows, preserving cross-window keyboard workflows.
- Focus rings are 2px `primary` with 2px offset; high contrast increases
  structural borders to 1.5px.
- Escape dismisses launcher/task switcher; modals follow Radix conventions.

## Touch and pointers

- Coarse pointers should use `data-density="touch"` (44px+ targets); hosts can
  map media queries to the WUI density attribute.
- Header drag and edge resize use Pointer Events (mouse, touch, pen).
- Dock hover transforms are suppressed under `prefers-reduced-motion`.
- All drag actions have non-drag alternatives through window controls and the
  panel/dock.

## Session restore

Sessions serialize windows, workspaces, focus, stacking and notifications.
Malformed windows are dropped with warnings; unknown workspace references fall
back safely. Launcher state is ephemeral. Persistence is debounced and scoped to
a caller-provided key and storage adapter.
