import * as React from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  CommandPalette,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  Icon,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  ToastProvider,
  useToast,
  type CommandItem,
} from "@wirtualize/wui"
import { doc } from "./types"

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button icon="add">Create workspace</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create workspace</DialogTitle>
          <DialogDescription>
            Workspaces keep windows, tiling and focus independent.
          </DialogDescription>
        </DialogHeader>
        <Field label="Workspace name" htmlFor="workspace-name">
          <Input id="workspace-name" defaultValue="Research" />
        </Field>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Create workspace</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AlertDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Close all windows</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Close all windows?</AlertDialogTitle>
        <AlertDialogDescription>
          Five windows will be closed. Unsaved edits in the text editor will be lost. Windowing
          state remains recoverable from the previous session snapshot.
        </AlertDialogDescription>
        <div className="mt-4 flex justify-end gap-2">
          <AlertDialogCancel>Keep windows open</AlertDialogCancel>
          <AlertDialogAction>Close all windows</AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" icon="right_panel_open">Open inspector</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Window properties</SheetTitle>
          <SheetDescription>Inspect and adjust the focused window.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-3">
          <Field label="Title" htmlFor="sheet-title">
            <Input id="sheet-title" defaultValue="Project Atlas" />
          </Field>
          <Field label="Workspace" htmlFor="sheet-workspace">
            <Input id="sheet-workspace" defaultValue="Workspace 1" />
          </Field>
          <p className="text-body-sm text-on-surface-variant">
            Sheets are modal surfaces for contextual editing. On narrow containers, use a bottom
            sheet to preserve reachability.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" icon="palette">Appearance</Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3">
        <p className="text-title font-medium text-on-surface">Appearance</p>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          Theme, density and effects can be changed per desktop instance.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-1">
          {["Light", "Dark", "System"].map((label) => (
            <Button key={label} size="sm" variant="subtle">{label}</Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function DropdownDemo() {
  const [showGrid, setShowGrid] = React.useState(true)
  const [sort, setSort] = React.useState("name")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" icon="sort">Sort and view</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuItem icon="sort_by_alpha" shortcut="N" onSelect={() => setSort("name")}>
          Name {sort === "name" ? "· active" : ""}
        </DropdownMenuItem>
        <DropdownMenuItem icon="schedule" onSelect={() => setSort("modified")}>
          Date modified
        </DropdownMenuItem>
        <DropdownMenuItem icon="data_usage" onSelect={() => setSort("size")}>
          Size
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          Show grid
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="settings" disabled>
          Folder settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ContextDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="flex h-36 w-full max-w-md flex-col items-center justify-center gap-2 rounded-[var(--wui-radius-md)] border border-dashed border-outline-variant/70 bg-surface-container-lowest text-body text-on-surface-variant">
          <Icon name="ads_click" size={24} />
          Right-click anywhere in this area
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem icon="folder_open">Open folder</ContextMenuItem>
        <ContextMenuItem icon="tab">Open in new window</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem icon="content_copy" shortcut="Ctrl C">Copy path</ContextMenuItem>
        <ContextMenuItem icon="edit" shortcut="F2">Rename</ContextMenuItem>
        <ContextMenuItem icon="delete" danger shortcut="Del">Move to trash</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const commandItems: CommandItem[] = [
  { id: "files", label: "Open Files", category: "Applications", icon: "folder", shortcut: "F", onSelect: () => {} },
  { id: "settings", label: "Open Settings", category: "Applications", icon: "settings", onSelect: () => {} },
  { id: "editor", label: "New document", category: "Actions", icon: "note_add", keywords: ["text", "write"], onSelect: () => {} },
  { id: "theme", label: "Switch to light theme", category: "Actions", icon: "light_mode", onSelect: () => {} },
  { id: "workspace", label: "Create workspace", category: "Workspaces", icon: "add_box", onSelect: () => {} },
]

function CommandDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button icon="search" onClick={() => setOpen(true)}>
        Open command launcher
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} items={commandItems} />
    </>
  )
}

function ToastDemoInner() {
  const { toast } = useToast()
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() => toast({ title: "Workspace created", description: "Workspace 5 is ready.", tone: "success" })}
      >
        Show success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: "Connection lost",
            description: "Cached session remains available.",
            tone: "warning",
            action: { label: "Retry", onClick: () => {} },
          })
        }
      >
        Show warning
      </Button>
    </div>
  )
}

function ToastDemo() {
  return (
    <ToastProvider>
      <ToastDemoInner />
    </ToastProvider>
  )
}

export const overlayDocs = [
  doc({
    slug: "dialog",
    title: "Dialog",
    description:
      "Modal surface for focused tasks. Focus is trapped, Escape dismisses, and the title/description are announced.",
    category: "Overlays",
    status: "stable",
    exports: ["Dialog", "DialogTrigger", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription", "DialogFooter"],
    examples: [
      {
        title: "Create workspace",
        code: `<Dialog>\n  <DialogTrigger asChild><Button>Create workspace</Button></DialogTrigger>\n  <DialogContent>\n    <DialogHeader>\n      <DialogTitle>Create workspace</DialogTitle>\n      <DialogDescription>Workspaces keep windows independent.</DialogDescription>\n    </DialogHeader>\n  </DialogContent>\n</Dialog>`,
        Demo: DialogDemo,
      },
    ],
    props: [
      { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Controlled visibility." },
      { name: "DialogContent.hideClose", type: "boolean", default: "false", description: "Hides the built-in close control only when another explicit exit exists." },
      { name: "modal", type: "boolean", default: "true", description: "Traps focus and blocks interaction outside." },
    ],
    accessibility: [
      "Always include DialogTitle; it is the accessible name.",
      "Use DialogDescription for consequences and context.",
      "Focus returns to the trigger on close. Destructive confirmations belong in AlertDialog.",
    ],
    keyboard: [
      { keys: "Esc", action: "Dismiss the dialog" },
      { keys: "Tab / Shift+Tab", action: "Cycle focus inside the dialog" },
    ],
  }),
  doc({
    slug: "alert-dialog",
    title: "AlertDialog",
    description: "Confirmation surface for destructive or irreversible actions, with Cancel focused by default.",
    category: "Overlays",
    status: "stable",
    exports: ["AlertDialog", "AlertDialogTrigger", "AlertDialogContent", "AlertDialogTitle", "AlertDialogDescription", "AlertDialogAction", "AlertDialogCancel"],
    examples: [
      {
        title: "Destructive confirmation",
        code: `<AlertDialog>\n  <AlertDialogTrigger asChild><Button variant="destructive">Close all</Button></AlertDialogTrigger>\n  <AlertDialogContent>\n    <AlertDialogTitle>Close all windows?</AlertDialogTitle>\n    <AlertDialogDescription>Unsaved edits will be lost.</AlertDialogDescription>\n  </AlertDialogContent>\n</AlertDialog>`,
        Demo: AlertDemo,
      },
    ],
    props: [
      { name: "AlertDialogAction", type: "button", description: "Confirms the action; style by intent, not by default red." },
      { name: "AlertDialogCancel", type: "button", description: "Declines and closes; focused by default per DESIGN.md." },
    ],
    accessibility: [
      "State the consequence in the description, not only the question in the title.",
      "Cancel is the default focus target.",
      "If undo exists, prefer an undoable action over a confirmation.",
    ],
  }),
  doc({
    slug: "sheet",
    title: "Sheet",
    description: "Edge-anchored modal panel for inspectors, mobile navigation and contextual editing.",
    category: "Overlays",
    status: "stable",
    exports: ["Sheet", "SheetTrigger", "SheetContent", "SheetHeader", "SheetTitle", "SheetDescription"],
    examples: [
      {
        title: "Inspector sheet",
        code: `<Sheet>\n  <SheetTrigger asChild><Button>Open inspector</Button></SheetTrigger>\n  <SheetContent side="right">…</SheetContent>\n</Sheet>`,
        Demo: SheetDemo,
      },
    ],
    props: [
      { name: "SheetContent.side", type: '"right" | "left" | "bottom"', default: '"right"', description: "Edge to anchor to." },
      { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Controlled visibility." },
    ],
    accessibility: [
      "Provide SheetTitle; use SheetDescription for additional context.",
      "On coarse pointers or narrow containers, bottom sheets are usually easier to reach.",
    ],
  }),
  doc({
    slug: "popover",
    title: "Popover",
    description: "Anchored, non-modal surface for compact controls such as appearance or filters.",
    category: "Overlays",
    status: "stable",
    exports: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverAnchor", "PopoverClose"],
    examples: [
      {
        title: "Appearance controls",
        code: `<Popover><PopoverTrigger asChild><Button>Appearance</Button></PopoverTrigger><PopoverContent>…</PopoverContent></Popover>`,
        Demo: PopoverDemo,
      },
    ],
    props: [
      { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Alignment to the trigger." },
      { name: "sideOffset", type: "number", default: "6", description: "Gap from the trigger." },
      { name: "modal", type: "boolean", default: "false", description: "Locks page interaction when true." },
    ],
    accessibility: [
      "Popover triggers receive aria-expanded and aria-controls.",
      "Escape closes and focus returns to the trigger.",
      "Do not place essential navigation solely inside a popover.",
    ],
  }),
  doc({
    slug: "dropdown-menu",
    title: "Dropdown menu",
    description: "Action menu with checkbox items, radio items, submenus and destructive styling.",
    category: "Overlays",
    status: "stable",
    exports: ["Menu", "MenuTrigger", "MenuContent", "MenuItem", "MenuCheckboxItem", "MenuRadioItem", "MenuLabel", "MenuSeparator", "MenuSub", "MenuSubTrigger", "MenuSubContent"],
    examples: [
      {
        title: "Sort and view",
        code: `<Menu><MenuTrigger asChild><Button>Sort</Button></MenuTrigger><MenuContent><MenuItem icon="schedule">Date modified</MenuItem></MenuContent></Menu>`,
        Demo: DropdownDemo,
      },
    ],
    props: [
      { name: "MenuItem.icon", type: "string", description: "Optional leading glyph." },
      { name: "MenuItem.shortcut", type: "string", description: "Right-aligned hint; it does not register the shortcut." },
      { name: "MenuItem.danger", type: "boolean", default: "false", description: "Error-tinted destructive action." },
      { name: "MenuContent.align", type: '"start" | "center" | "end"', default: '"start"', description: "Alignment." },
    ],
    accessibility: [
      "Radix menu semantics, typeahead, arrow keys and Escape are built in.",
      "Menu item shortcuts are labels; implement the actual binding separately.",
      "Use MenuCheckboxItem for independent toggles and MenuRadioItem for exclusive choices.",
    ],
    keyboard: [
      { keys: "↑ / ↓", action: "Move highlight" },
      { keys: "→ / ←", action: "Open / close a submenu" },
      { keys: "Enter / Space", action: "Activate item" },
      { keys: "Esc", action: "Close menu" },
    ],
  }),
  doc({
    slug: "context-menu",
    title: "Context menu",
    description: "Right-click or long-press action menu scoped to the surface beneath the pointer.",
    category: "Overlays",
    status: "stable",
    exports: ["ContextMenu", "ContextMenuTrigger", "ContextMenuContent", "ContextMenuItem", "ContextMenuSeparator", "ContextMenuSub"],
    examples: [
      {
        title: "File actions",
        code: `<ContextMenu><ContextMenuTrigger asChild><div>Right-click here</div></ContextMenuTrigger><ContextMenuContent>…</ContextMenuContent></ContextMenu>`,
        Demo: ContextDemo,
      },
    ],
    props: [
      { name: "ContextMenuTrigger", type: "element", description: "The region that receives the context-menu gesture." },
      { name: "ContextMenuItem.danger", type: "boolean", default: "false", description: "Destructive tone." },
    ],
    accessibility: [
      "Context menus supplement visible controls; never make them the only path to an action.",
      "Keyboard equivalent: Shift+F10 or the platform context-menu key.",
      "Touch users need a visible overflow action.",
    ],
  }),
  doc({
    slug: "command-palette",
    title: "Command palette",
    description:
      "Raycast-inspired 640px Tier 3 launcher with fuzzy search, grouped results and full keyboard navigation.",
    category: "Overlays",
    status: "stable",
    exports: ["CommandPalette", "CommandItem"],
    examples: [
      {
        title: "Launcher",
        description: "Type to filter; arrow keys move; Enter runs; Escape closes.",
        code: `<CommandPalette open={open} onOpenChange={setOpen} items={items} />`,
        Demo: CommandDemo,
      },
    ],
    props: [
      { name: "open", type: "boolean", required: true, description: "Visibility." },
      { name: "onOpenChange", type: "(open: boolean) => void", required: true, description: "Visibility callback." },
      { name: "items", type: "CommandItem[]", required: true, description: "Actions with label, category, icon, keywords, shortcut and onSelect." },
      { name: "placeholder", type: "string", description: "Search placeholder." },
      { name: "emptyMessage", type: "string", description: "Shown when nothing matches." },
    ],
    accessibility: [
      "Input uses combobox semantics with aria-activedescendant; results use role=listbox/option.",
      "The dialog has an accessible title and traps focus while open.",
      "Every command also needs a visible path elsewhere in the UI.",
    ],
    keyboard: [
      { keys: "↑ / ↓", action: "Move result highlight" },
      { keys: "Enter", action: "Run active command" },
      { keys: "Home / End", action: "Jump to first or last result" },
      { keys: "Esc", action: "Close" },
    ],
    limitations: [
      "The palette is controlled; hosts own the open state and shortcut binding.",
    ],
  }),
  doc({
    slug: "toast",
    title: "Toast",
    description: "Non-blocking notifications with tone, action, swipe dismissal and a scoped provider.",
    category: "Feedback",
    status: "stable",
    exports: ["ToastProvider", "useToast"],
    examples: [
      {
        title: "Notifications",
        code: `const { toast } = useToast()\n\ntoast({ title: "Workspace created", description: "Workspace 5 is ready.", tone: "success" })`,
        Demo: ToastDemo,
      },
    ],
    props: [
      { name: "ToastProvider.limit", type: "number", default: "4", description: "Maximum simultaneously visible toasts." },
      { name: "toast.title", type: "string", required: true, description: "Short outcome summary." },
      { name: "toast.description", type: "string", description: "Supporting detail." },
      { name: "toast.tone", type: '"default" | "success" | "warning" | "error"', default: '"default"', description: "Semantic tone and icon." },
      { name: "toast.action", type: "{ label, onClick }", description: "Optional recovery action." },
    ],
    accessibility: [
      "Radix Toast announces content and supports keyboard dismissal.",
      "Toasts do not steal focus and never contain the only way to recover.",
      "Multiple providers are supported; toasts stay scoped to the owning surface.",
    ],
    limitations: ["Toasts are transient by design; persistent messages belong in a banner or notification center."],
  }),
]
