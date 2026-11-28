import * as React from "react"
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
  Combobox,
  Field,
  IconButton,
  Input,
  Kbd,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  ScrollArea,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Icon,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@wirtualize/wui"
import { doc } from "./types"

function ButtonDemo() {
  const [loading, setLoading] = React.useState(false)
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button>New window</Button>
        <Button variant="secondary">Duplicate</Button>
        <Button variant="outline">Move to workspace</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Close session</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" icon="add">Small</Button>
        <Button icon="add">Default</Button>
        <Button size="lg" icon="rocket_launch">Large</Button>
        <Button loading={loading} onClick={() => setLoading((value) => !value)}>
          {loading ? "Working…" : "Toggle busy state"}
        </Button>
      </div>
    </div>
  )
}

const buttonCode = `import { Button } from "@wirtualize/wui"

export function Actions() {
  return (
    <>
      <Button>New window</Button>
      <Button variant="secondary">Duplicate</Button>
      <Button variant="outline">Move to workspace</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Close session</Button>
    </>
  )
}`

function IconButtonDemo() {
  const [pinned, setPinned] = React.useState(true)
  return (
    <div className="flex items-center gap-2">
      <IconButton icon="arrow_back" label="Go back" />
      <IconButton icon="arrow_forward" label="Go forward" />
      <IconButton
        icon="push_pin"
        label={pinned ? "Unpin window" : "Pin window"}
        aria-pressed={pinned}
        filled={pinned}
        onClick={() => setPinned((value) => !value)}
      />
      <IconButton icon="more_horiz" label="More actions" />
      <IconButton icon="close" label="Close window" variant="destructive-ghost" />
    </div>
  )
}

function InputDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Field label="Window title" description="Shown in the window header and task switcher." htmlFor="demo-window-title">
        <Input id="demo-window-title" defaultValue="Project Atlas" />
      </Field>
      <Field label="Workspace name" error="Workspace names must be unique." htmlFor="demo-window-error" required>
        <Input id="demo-window-error" aria-invalid defaultValue="Workspace 1" />
      </Field>
      <Field label="Disabled field" htmlFor="demo-window-disabled">
        <Input id="demo-window-disabled" disabled defaultValue="Read only" />
      </Field>
    </div>
  )
}

function SearchDemo() {
  const [query, setQuery] = React.useState("")
  const results = ["Project Atlas", "Design tokens", "Window manager", "Release notes"].filter((item) =>
    item.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput
        aria-label="Search documents"
        placeholder="Search documents…"
        shortcut="Ctrl K"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onClear={() => setQuery("")}
      />
      <div className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-1.5">
        {results.length ? (
          results.map((result) => (
            <div key={result} className="flex h-8 items-center gap-2 rounded-sm px-2 text-body text-on-surface-variant">
              <Icon name="description" size={16} />
              <span>{result}</span>
            </div>
          ))
        ) : (
          <p className="px-2 py-4 text-center text-body-sm text-on-surface-variant">No documents match.</p>
        )}
      </div>
    </div>
  )
}

function SelectDemo() {
  const [density, setDensity] = React.useState("comfortable")
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="density-select">Density</Label>
      <Select value={density} onValueChange={setDensity}>
        <SelectTrigger id="density-select" aria-label="Density">
          <SelectValue placeholder="Choose density" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="compact">Compact</SelectItem>
          <SelectItem value="comfortable">Comfortable</SelectItem>
          <SelectItem value="touch">Touch</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-body-sm text-on-surface-variant">Selected: {density}</p>
    </div>
  )
}

const comboboxOptions = [
  { value: "aurora", label: "Aurora", description: "Blue and mint layered gradient" },
  { value: "dune", label: "Dune", description: "Warm sand and amber" },
  { value: "meadow", label: "Meadow", description: "Green and teal" },
  { value: "graphite", label: "Graphite", description: "Neutral desktop canvas" },
]

function ComboboxDemo() {
  const [wallpaper, setWallpaper] = React.useState("aurora")
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="wallpaper-combobox">Wallpaper</Label>
      <Combobox
        id="wallpaper-combobox"
        options={comboboxOptions}
        value={wallpaper}
        onValueChange={setWallpaper}
        placeholder="Choose a wallpaper"
        searchPlaceholder="Search wallpapers…"
      />
      <p className="text-body-sm text-on-surface-variant">Applied wallpaper: {wallpaper}</p>
    </div>
  )
}

function CheckboxDemo() {
  const [items, setItems] = React.useState({ grid: true, hidden: false, snap: true })
  const toggle = (key: keyof typeof items) => setItems((current) => ({ ...current, [key]: !current[key] }))
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {[
        ["grid", "Show grid"],
        ["hidden", "Show hidden files"],
        ["snap", "Snap windows to edges"],
      ].map(([key, label]) => (
        <label key={key} className="flex items-center gap-2.5 text-body text-on-surface">
          <Checkbox checked={items[key as keyof typeof items]} onCheckedChange={() => toggle(key as keyof typeof items)} />
          {label}
        </label>
      ))}
      <p className="text-body-sm text-on-surface-variant">
        {Object.values(items).filter(Boolean).length} of 3 options enabled
      </p>
    </div>
  )
}

function RadioDemo() {
  const [theme, setTheme] = React.useState("dark")
  return (
    <RadioGroup value={theme} onValueChange={setTheme} aria-label="Theme">
      {[
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
        { value: "system", label: "Follow system" },
      ].map((option) => (
        <label key={option.value} className="flex items-center gap-2.5 text-body text-on-surface">
          <RadioGroupItem value={option.value} id={`theme-${option.value}`} />
          {option.label}
        </label>
      ))}
    </RadioGroup>
  )
}

function SwitchDemo() {
  const [effects, setEffects] = React.useState(true)
  const [contrast, setContrast] = React.useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <label className="flex items-center justify-between gap-4 text-body text-on-surface">
        Rich visual effects
        <Switch checked={effects} onCheckedChange={setEffects} aria-label="Rich visual effects" />
      </label>
      <label className="flex items-center justify-between gap-4 text-body text-on-surface">
        High contrast
        <Switch checked={contrast} onCheckedChange={setContrast} aria-label="High contrast" />
      </label>
      <p className="text-body-sm text-on-surface-variant">
        Effects {effects ? "enabled" : "disabled"} · contrast {contrast ? "high" : "normal"}
      </p>
    </div>
  )
}

function SliderDemo() {
  const [volume, setVolume] = React.useState(64)
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="volume-slider">Output volume</Label>
        <span className="text-mono-sm text-on-surface-variant tabular">{volume}%</span>
      </div>
      <Slider
        id="volume-slider"
        value={[volume]}
        onValueChange={([value]) => setVolume(value ?? 0)}
        max={100}
        step={1}
        aria-label="Output volume"
      />
    </div>
  )
}

function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="primary">Active</Badge>
      <Badge variant="success" dot>Running</Badge>
      <Badge variant="warning" dot>Degraded</Badge>
      <Badge variant="error" dot>Offline</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="secondary" size="sm">v0.1.0</Badge>
    </div>
  )
}

function KbdDemo() {
  return (
    <div className="flex flex-col gap-3 text-body text-on-surface">
      <div className="flex items-center gap-2">
        <span>Open launcher</span>
        <span className="ml-auto flex gap-1"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
      </div>
      <Separator />
      <div className="flex items-center gap-2">
        <span>Close active window</span>
        <span className="ml-auto flex gap-1"><Kbd>Alt</Kbd><Kbd>Shift</Kbd><Kbd>Q</Kbd></span>
      </div>
      <div className="flex items-center gap-2">
        <span>Switch workspace</span>
        <span className="ml-auto flex gap-1"><Kbd>Alt</Kbd><Kbd>1</Kbd></span>
      </div>
    </div>
  )
}

function ProgressDemo() {
  const [value, setValue] = React.useState(42)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Progress value={value} aria-label="Export progress" />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setValue((current) => Math.max(0, current - 10))}>
          Less
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue((current) => Math.min(100, current + 10))}>
          More
        </Button>
        <span className="ml-auto text-mono-sm text-on-surface-variant tabular">{value}%</span>
      </div>
    </div>
  )
}

function SkeletonDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}

function AvatarDemo() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="sm"><AvatarFallback>ML</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>WU</AvatarFallback></Avatar>
      <Avatar size="lg">
        <AvatarFallback>WI</AvatarFallback>
      </Avatar>
      <Avatar size="xl"><AvatarFallback>AT</AvatarFallback></Avatar>
    </div>
  )
}

function TabsDemo() {
  return (
    <Tabs defaultValue="windows" className="w-full max-w-md">
      <TabsList aria-label="Desktop settings">
        <TabsTrigger value="windows">Windows</TabsTrigger>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
        <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
      </TabsList>
      <TabsContent value="windows" className="text-body text-on-surface-variant">
        New windows open centered with an 8px cascade offset.
      </TabsContent>
      <TabsContent value="appearance" className="text-body text-on-surface-variant">
        Theme, density and effects are scoped to the owning desktop instance.
      </TabsContent>
      <TabsContent value="workspaces" className="text-body text-on-surface-variant">
        Each workspace keeps its own windows and optional automatic tiling.
      </TabsContent>
    </Tabs>
  )
}

function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="window" className="w-full max-w-md">
      <AccordionItem value="window">
        <AccordionTrigger>Window behavior</AccordionTrigger>
        <AccordionContent>Drag headers to move, edges to resize. Snapping previews appear near canvas edges.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="effects">
        <AccordionTrigger>Visual effects</AccordionTrigger>
        <AccordionContent>Rich, Balanced and Performance profiles share identical geometry and contrast.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="shortcuts">
        <AccordionTrigger>Keyboard shortcuts</AccordionTrigger>
        <AccordionContent>Shortcuts are browser-aware preferences with visible alternatives for every action.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-3">
        {["cut", "content_copy", "content_paste", "delete"].map((icon) => (
          <Tooltip key={icon}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label={icon.replace("_", " ")}>
                <Icon name={icon} size={18} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{icon === "delete" ? "Delete selection" : icon.replace("content_", "")}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

function ScrollDemo() {
  return (
    <ScrollArea className="h-44 w-full max-w-sm rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-lowest">
      <div className="flex flex-col p-2">
        {Array.from({ length: 18 }, (_, index) => (
          <div key={index} className="flex h-9 items-center gap-2 rounded-sm px-2 text-body text-on-surface-variant">
            <span className="wui-icon text-[16px]">description</span>
            Document {String(index + 1).padStart(2, "0")}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}

export const controlDocs: ReturnType<typeof doc>[] = [
  doc({
    slug: "button",
    title: "Button",
    description:
      "Buttons trigger actions. WUI ships seven visual variants, four sizes, loading state and asChild composition for links.",
    category: "Controls",
    status: "stable",
    exports: ["Button", "ButtonGroup", "buttonVariants"],
    examples: [
      {
        title: "Variants and sizes",
        description: "Use one primary action per surface. Destructive actions never rely on color alone.",
        code: buttonCode,
        Demo: ButtonDemo,
      },
    ],
    props: [
      { name: "variant", type: '"default" | "secondary" | "outline" | "ghost" | "subtle" | "destructive" | "destructive-ghost" | "link"', default: '"default"', description: "Visual emphasis." },
      { name: "size", type: '"sm" | "default" | "lg" | "icon" | "icon-sm" | "icon-lg"', default: '"default"', description: "Control height from the density-aware scale." },
      { name: "asChild", type: "boolean", default: "false", description: "Compose behavior onto a single child element, such as a link." },
      { name: "loading", type: "boolean", default: "false", description: "Shows a spinner and sets aria-busy. The label remains available." },
      { name: "icon / iconRight", type: "string", description: "Material Symbols glyph rendered before or after the label." },
    ],
    accessibility: [
      "Renders a native button by default; keep asChild for links so browser semantics are preserved.",
      "Loading buttons expose aria-busy and keep an accessible label.",
      "Icon-only actions must use IconButton, which requires a label.",
      "Disabled buttons are removed from pointer interaction and marked aria-disabled when needed.",
    ],
    keyboard: [
      { keys: "Enter / Space", action: "Activate the focused button" },
      { keys: "Tab", action: "Move focus to the next control" },
    ],
  }),
  doc({
    slug: "icon-button",
    title: "IconButton",
    description: "A square, icon-only control with a required accessible label. Used for window controls, toolbars and trays.",
    category: "Controls",
    status: "stable",
    exports: ["IconButton", "IconTip"],
    examples: [
      {
        title: "Toolbar actions",
        description: "The label is always required; title and aria-label derive from it. `filled` reflects active toggles.",
        code: `import { IconButton } from "@wirtualize/wui"\n\n<IconButton icon="push_pin" label="Pin window" filled />`,
        Demo: IconButtonDemo,
      },
    ],
    props: [
      { name: "icon", type: "string", required: true, description: "Material Symbols ligature name." },
      { name: "label", type: "string", required: true, description: "Accessible name and default tooltip/title." },
      { name: "filled", type: "boolean", default: "false", description: "Uses the filled Material Symbols axis for active states." },
      { name: "variant", type: "Button variant", default: '"ghost"', description: "Visual emphasis." },
      { name: "size", type: '"icon" | "icon-sm" | "icon-lg"', default: '"icon"', description: "Square control size." },
    ],
    accessibility: [
      "Never omit the label; icon-only actions are unusable to screen-reader users without it.",
      "Toggle buttons should also expose aria-pressed.",
      "The visible tooltip is supplementary; it is not the accessible name.",
    ],
  }),
  doc({
    slug: "input",
    title: "Input",
    description: "Single-line text fields with density-aware height, error styling and shadcn-compatible composition.",
    category: "Controls",
    status: "stable",
    exports: ["Input", "Textarea", "Field", "Label"],
    examples: [
      {
        title: "Fields and validation",
        code: `import { Field, Input } from "@wirtualize/wui"\n\n<Field label="Window title" description="Shown in the header.">\n  <Input defaultValue="Project Atlas" />\n</Field>`,
        Demo: InputDemo,
      },
    ],
    props: [
      { name: "aria-invalid", type: "boolean", default: "false", description: "Applies the error border and focus ring." },
      { name: "disabled", type: "boolean", default: "false", description: "Marks the field unavailable at 55% opacity." },
      { name: "Field.label", type: "ReactNode", description: "Renders a Label associated through htmlFor." },
      { name: "Field.error", type: "ReactNode", description: "Inline error text with an icon and role=alert." },
      { name: "Field.description", type: "ReactNode", description: "Helper text when no error is present." },
    ],
    accessibility: [
      "Always pair a field with a visible label; placeholder text is not a label.",
      "Error text uses role=alert and should be referenced by aria-describedby when composing manually.",
      "Disabled state is not a substitute for validation messaging.",
    ],
  }),
  doc({
    slug: "search-input",
    title: "SearchInput",
    description: "A search field with leading icon, clear affordance and an optional shortcut keycap.",
    category: "Controls",
    status: "stable",
    exports: ["SearchInput"],
    examples: [
      {
        title: "Filtering",
        description: "Controlled value with a clear button that appears only when there is a query.",
        code: `<SearchInput aria-label="Search documents" value={query} onChange={...} onClear={() => setQuery("")} shortcut="Ctrl K" />`,
        Demo: SearchDemo,
      },
    ],
    props: [
      { name: "value", type: "string", description: "Controlled query." },
      { name: "onClear", type: "() => void", description: "Renders the clear button when value is non-empty." },
      { name: "shortcut", type: "string", description: "Keycap hint shown when the field is empty." },
      { name: "containerClassName", type: "string", description: "Styles the outer frame without affecting the input." },
    ],
    accessibility: [
      "Pass aria-label when no visible label is present.",
      "The clear button has an accessible name; it is keyboard reachable.",
      "Search is incremental and never the only way to access content.",
    ],
  }),
  doc({
    slug: "textarea",
    title: "Textarea",
    description: "Multi-line text entry with the same token, focus and error treatment as Input.",
    category: "Controls",
    status: "stable",
    exports: ["Textarea"],
    examples: [
      {
        title: "Notes",
        code: `<Textarea placeholder="Add a note to this window…" aria-label="Notes" />`,
        Demo: function TextareaDemo() {
          return <Textarea className="max-w-md" placeholder="Add a note to this window…" aria-label="Notes" rows={5} />
        },
      },
    ],
    props: [
      { name: "rows", type: "number", description: "Initial visible line count; the field remains resizable vertically." },
      { name: "aria-invalid", type: "boolean", default: "false", description: "Error border." },
      { name: "disabled", type: "boolean", default: "false", description: "Unavailable state." },
    ],
    accessibility: [
      "Use a visible Label or aria-label.",
      "Keep error text adjacent and programmatically associated when validating.",
    ],
  }),
  doc({
    slug: "select",
    title: "Select",
    description: "Radix-backed single select with Typeahead, collision-aware positioning and glass overlay styling.",
    category: "Controls",
    status: "stable",
    exports: ["Select", "SelectTrigger", "SelectContent", "SelectItem", "SelectValue", "SelectGroup", "SelectLabel", "SelectSeparator"],
    examples: [
      {
        title: "Density selector",
        code: `<Select value={density} onValueChange={setDensity}>\n  <SelectTrigger aria-label="Density"><SelectValue /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value="compact">Compact</SelectItem>\n    <SelectItem value="comfortable">Comfortable</SelectItem>\n  </SelectContent>\n</Select>`,
        Demo: SelectDemo,
      },
    ],
    props: [
      { name: "value", type: "string", description: "Controlled selected value." },
      { name: "defaultValue", type: "string", description: "Uncontrolled initial value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Selection callback." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables the trigger." },
    ],
    accessibility: [
      "Built on Radix Select: typeahead, roving focus, Escape dismissal and collision handling are provided.",
      "Provide an accessible name on SelectTrigger, usually through a Field label.",
      "Groups and labels are announced structurally.",
    ],
    keyboard: [
      { keys: "Space / Enter", action: "Open the select" },
      { keys: "↑ / ↓", action: "Move highlight" },
      { keys: "Enter", action: "Commit selection" },
      { keys: "Esc", action: "Close without changing" },
    ],
  }),
  doc({
    slug: "combobox",
    title: "Combobox",
    description: "Searchable single select with fuzzy filtering, descriptions and icon support.",
    category: "Controls",
    status: "stable",
    exports: ["Combobox", "ComboboxOption"],
    examples: [
      {
        title: "Searchable wallpaper picker",
        code: `<Combobox\n  options={wallpapers}\n  value={wallpaper}\n  onValueChange={setWallpaper}\n  searchPlaceholder="Search wallpapers…"\n/>`,
        Demo: ComboboxDemo,
      },
    ],
    props: [
      { name: "options", type: "ComboboxOption[]", required: true, description: "Values, labels, optional descriptions and icons." },
      { name: "value", type: "string", description: "Controlled selected value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when an option is chosen." },
      { name: "searchPlaceholder", type: "string", default: '"Search…"', description: "Search field placeholder." },
      { name: "emptyMessage", type: "string", default: '"No results found"', description: "Empty result copy." },
    ],
    accessibility: [
      "Trigger and search input expose combobox semantics with aria-expanded and aria-activedescendant.",
      "Options use role=option with aria-selected.",
      "Arrow keys move the active option; Enter selects.",
    ],
    limitations: [
      "Single selection only. Multi-select composition is planned.",
    ],
  }),
  doc({
    slug: "checkbox",
    title: "Checkbox",
    description: "Tri-state checkbox for independent options, with an indeterminate visual state.",
    category: "Selection",
    status: "stable",
    exports: ["Checkbox", "Choice"],
    examples: [
      {
        title: "Preferences",
        code: `<label className="flex items-center gap-2">\n  <Checkbox checked={snap} onCheckedChange={setSnap} />\n  Snap windows to edges\n</label>`,
        Demo: CheckboxDemo,
      },
    ],
    props: [
      { name: "checked", type: "boolean | 'indeterminate'", description: "Controlled state." },
      { name: "defaultChecked", type: "boolean", description: "Uncontrolled initial state." },
      { name: "onCheckedChange", type: "(checked: boolean | 'indeterminate') => void", description: "Change callback." },
      { name: "disabled", type: "boolean", default: "false", description: "Unavailable state." },
    ],
    accessibility: [
      "Renders Radix Checkbox with native form participation.",
      "Always associate a visible label via nesting or htmlFor.",
      "Indeterminate is a visual state and must be described in surrounding text when it carries meaning.",
    ],
  }),
  doc({
    slug: "radio-group",
    title: "RadioGroup",
    description: "Single-choice group with roving tab focus and arrow-key selection.",
    category: "Selection",
    status: "stable",
    exports: ["RadioGroup", "RadioGroupItem"],
    examples: [
      {
        title: "Theme choice",
        code: `<RadioGroup value={theme} onValueChange={setTheme} aria-label="Theme">\n  <RadioGroupItem value="dark" id="dark" />\n</RadioGroup>`,
        Demo: RadioDemo,
      },
    ],
    props: [
      { name: "value", type: "string", description: "Controlled selected value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Selection callback." },
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"vertical"', description: "Arrow-key axis." },
    ],
    accessibility: [
      "Use one option per mutually exclusive choice.",
      "Arrow keys move and select within the group; Tab moves to the group as a whole.",
      "Provide a group label with aria-label or a fieldset/legend.",
    ],
  }),
  doc({
    slug: "switch",
    title: "Switch",
    description: "Immediate binary toggle for settings, with distinct on/off labels.",
    category: "Selection",
    status: "stable",
    exports: ["Switch"],
    examples: [
      {
        title: "Effects and contrast",
        code: `<Switch checked={effects} onCheckedChange={setEffects} aria-label="Rich visual effects" />`,
        Demo: SwitchDemo,
      },
    ],
    props: [
      { name: "checked", type: "boolean", description: "Controlled state." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Change callback." },
      { name: "disabled", type: "boolean", default: "false", description: "Unavailable state." },
    ],
    accessibility: [
      "Switches apply changes immediately; if a Save step is required, use a checkbox instead.",
      "Give the switch an accessible name from its visible label or aria-label.",
      "Do not rely on color alone; the thumb position communicates state.",
    ],
  }),
  doc({
    slug: "slider",
    title: "Slider",
    description: "Continuous value selection with keyboard support and tabular value readouts.",
    category: "Selection",
    status: "stable",
    exports: ["Slider"],
    examples: [
      {
        title: "Volume",
        code: `<Slider value={[volume]} onValueChange={([value]) => setVolume(value)} aria-label="Output volume" />`,
        Demo: SliderDemo,
      },
    ],
    props: [
      { name: "value", type: "number[]", description: "Controlled values." },
      { name: "onValueChange", type: "(value: number[]) => void", description: "Continuous change callback." },
      { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Range configuration." },
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Layout axis." },
    ],
    accessibility: [
      "Always provide a name and a visible current value where precision matters.",
      "Arrow keys adjust by step; Home/End jump to bounds.",
      "Pair with a numeric input when exact entry is required.",
    ],
  }),
  doc({
    slug: "badge",
    title: "Badge",
    description: "Compact status and metadata labels with optional dot or icon.",
    category: "Feedback",
    status: "stable",
    exports: ["Badge", "badgeVariants"],
    examples: [
      {
        title: "Status variants",
        code: `<Badge variant="success" dot>Running</Badge>`,
        Demo: BadgeDemo,
      },
    ],
    props: [
      { name: "variant", type: '"neutral" | "primary" | "secondary" | "tertiary" | "success" | "warning" | "error" | "outline"', default: '"neutral"', description: "Semantic tone." },
      { name: "dot", type: "boolean", default: "false", description: "Leading status dot." },
      { name: "icon", type: "string", description: "Material Symbols glyph." },
      { name: "size", type: '"default" | "sm"', default: '"default"', description: "Badge height." },
    ],
    accessibility: [
      "Badges are text; never use color alone to convey status.",
      "Decorative dots are hidden from assistive technology.",
    ],
  }),
  doc({
    slug: "kbd",
    title: "Kbd",
    description: "Monospaced keycap for shortcuts and terminal hints.",
    category: "Feedback",
    status: "stable",
    exports: ["Kbd", "KeyboardShortcut"],
    examples: [
      {
        title: "Shortcut hints",
        code: `<Kbd>Ctrl</Kbd><Kbd>K</Kbd>`,
        Demo: KbdDemo,
      },
    ],
    props: [
      { name: "children", type: "ReactNode", description: "Key label." },
    ],
    accessibility: [
      "Use semantic <kbd> output, not styled spans.",
      "Shortcut hints are supplementary; the actual action must remain visible.",
    ],
  }),
  doc({
    slug: "progress",
    title: "Progress",
    description: "Determinate progress indicator for exports, transfers and loading.",
    category: "Feedback",
    status: "stable",
    exports: ["Progress", "Spinner"],
    examples: [
      {
        title: "Determinate progress",
        code: `<Progress value={value} aria-label="Export progress" />`,
        Demo: ProgressDemo,
      },
    ],
    props: [
      { name: "value", type: "number", description: "Percentage from 0 to 100." },
      { name: "tone", type: '"primary" | "success" | "warning" | "error"', default: '"primary"', description: "Semantic color." },
    ],
    accessibility: [
      "Radix Progress exposes progressbar semantics when a value is present.",
      "Provide an aria-label describing the operation.",
      "Use Spinner for unknown duration; do not fake a percentage.",
    ],
  }),
  doc({
    slug: "skeleton",
    title: "Skeleton",
    description: "Static-dimension loading placeholder that becomes static under reduced motion.",
    category: "Feedback",
    status: "stable",
    exports: ["Skeleton"],
    examples: [
      {
        title: "Loading row",
        code: `<Skeleton className="size-10 rounded-full" />\n<Skeleton className="h-3 w-2/3" />`,
        Demo: SkeletonDemo,
      },
    ],
    props: [
      { name: "className", type: "string", description: "Set width and height to match the final content." },
    ],
    accessibility: [
      "Skeletons are aria-hidden; announce loading separately with aria-busy or a live region.",
      "Avoid infinite shimmer under prefers-reduced-motion; WUI disables it automatically.",
    ],
  }),
  doc({
    slug: "avatar",
    title: "Avatar",
    description: "Image avatar with graceful initials fallback and four sizes.",
    category: "Feedback",
    status: "stable",
    exports: ["Avatar", "AvatarImage", "AvatarFallback"],
    examples: [
      {
        title: "Sizes and fallback",
        code: `<Avatar><AvatarImage src={src} alt="" /><AvatarFallback>WU</AvatarFallback></Avatar>`,
        Demo: AvatarDemo,
      },
    ],
    props: [
      { name: "size", type: '"sm" | "default" | "lg" | "xl"', default: '"default"', description: "Avatar dimensions." },
      { name: "AvatarImage.src", type: "string", description: "Image source; falls back on load failure." },
      { name: "AvatarFallback", type: "ReactNode", description: "Initials or icon shown when no image loads." },
    ],
    accessibility: [
      "Avatars that convey identity need adjacent text or an accessible label.",
      "Decorative images use alt=\"\".",
    ],
  }),
  doc({
    slug: "tabs",
    title: "Tabs",
    description: "Pill or underline tab sets for switching related views without leaving the surface.",
    category: "Navigation",
    status: "stable",
    exports: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
    examples: [
      {
        title: "Settings tabs",
        code: `<Tabs defaultValue="windows">\n  <TabsList><TabsTrigger value="windows">Windows</TabsTrigger></TabsList>\n  <TabsContent value="windows">…</TabsContent>\n</Tabs>`,
        Demo: TabsDemo,
      },
    ],
    props: [
      { name: "defaultValue", type: "string", description: "Uncontrolled initial tab." },
      { name: "value / onValueChange", type: "string / (value: string) => void", description: "Controlled tab state." },
      { name: "TabsList.variant", type: '"pill" | "underline"', default: '"pill"', description: "Visual treatment." },
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Arrow-key axis." },
    ],
    accessibility: [
      "Radix Tabs provides tablist/tab/tabpanel semantics and roving focus.",
      "Arrow keys move between tabs; Home/End jump to bounds.",
      "Tabs do not replace routing when the view should be linkable; use links for pages.",
    ],
  }),
  doc({
    slug: "accordion",
    title: "Accordion",
    description: "Progressive disclosure for secondary settings and documentation sections.",
    category: "Navigation",
    status: "stable",
    exports: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
    examples: [
      {
        title: "Disclosure list",
        code: `<Accordion type="single" collapsible>\n  <AccordionItem value="window"><AccordionTrigger>Window behavior</AccordionTrigger>…</AccordionItem>\n</Accordion>`,
        Demo: AccordionDemo,
      },
    ],
    props: [
      { name: "type", type: '"single" | "multiple"', required: true, description: "Whether one or many items stay open." },
      { name: "collapsible", type: "boolean", default: "false", description: "Allows a single item to close." },
      { name: "defaultValue", type: "string | string[]", description: "Initially open item(s)." },
    ],
    accessibility: [
      "Triggers expose aria-expanded and control their content region.",
      "Enter/Space toggle; arrow keys move between headers.",
      "Do not hide essential controls only inside collapsed content.",
    ],
  }),
  doc({
    slug: "tooltip",
    title: "Tooltip",
    description: "Short contextual labels for icon-only controls and truncated metadata.",
    category: "Overlays",
    status: "stable",
    exports: ["Tooltip", "TooltipProvider", "TooltipTrigger", "TooltipContent"],
    examples: [
      {
        title: "Icon actions",
        code: `<TooltipProvider><Tooltip><TooltipTrigger asChild><IconButton icon="cut" label="Cut" /></TooltipTrigger><TooltipContent>Cut selection</TooltipContent></Tooltip></TooltipProvider>`,
        Demo: TooltipDemo,
      },
    ],
    props: [
      { name: "delayDuration", type: "number", default: "700", description: "Provider hover delay in ms." },
      { name: "side / align", type: "string", description: "Preferred placement with collision handling." },
      { name: "sideOffset", type: "number", default: "6", description: "Gap from the trigger." },
    ],
    accessibility: [
      "Tooltips supplement, never replace, an accessible name.",
      "Content is shown on focus as well as hover.",
      "Avoid interactive content inside tooltips.",
    ],
  }),
  doc({
    slug: "scroll-area",
    title: "ScrollArea",
    description: "Styled scroll container with consistent thin scrollbars across platforms.",
    category: "Layout",
    status: "stable",
    exports: ["ScrollArea", "ScrollBar"],
    examples: [
      {
        title: "Bounded list",
        code: `<ScrollArea className="h-44">…</ScrollArea>`,
        Demo: ScrollDemo,
      },
    ],
    props: [
      { name: "orientation", type: '"vertical" | "horizontal" | "both"', default: '"vertical"', description: "Which scrollbars to render." },
      { name: "viewportClassName", type: "string", description: "Styles the inner viewport." },
    ],
    accessibility: [
      "Keyboard users can scroll a focused viewport; do not trap scroll.",
      "Native scroll behavior is preserved; the component only styles scrollbars.",
    ],
  }),
  doc({
    slug: "separator",
    title: "Separator",
    description: "Hairline divider for menus, toolbars and settings groups.",
    category: "Layout",
    status: "stable",
    exports: ["Separator"],
    examples: [
      {
        title: "Horizontal and vertical",
        code: `<Separator />\n<Separator orientation="vertical" className="h-4" />`,
        Demo: function SeparatorDemo() {
          return (
            <div className="flex w-full max-w-md flex-col gap-4">
              <div className="flex h-6 items-center gap-3 text-body text-on-surface-variant">
                Window <Separator orientation="vertical" className="h-4" /> Workspace <Separator orientation="vertical" className="h-4" /> Locks
              </div>
              <Separator />
              <p className="text-body text-on-surface-variant">Dividers use decorative outline-variant hairlines.</p>
            </div>
          )
        },
      },
    ],
    props: [
      { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Divider axis." },
      { name: "decorative", type: "boolean", default: "true", description: "Hides semantics when the divider is purely visual." },
    ],
    accessibility: [
      "Decorative separators are hidden from assistive technology.",
      "Set decorative={false} only when the divider conveys structural grouping that must be announced.",
    ],
  }),
]
