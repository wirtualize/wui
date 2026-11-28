import * as React from "react"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  Choice,
  Combobox,
  Field,
  Icon,
  IconButton,
  Input,
  Kbd,
  Progress,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  StatusBar,
  Switch,
  useToast,
} from "@wirtualize/wui"
import type { DesktopAppProps } from "@wirtualize/wui-desktop"

const commandOptions = [
  { value: "files", label: "Open Files", description: "Browse the demo workspace", icon: "folder" },
  {
    value: "settings",
    label: "Open Settings",
    description: "Appearance and desktop",
    icon: "settings",
  },
  {
    value: "monitor",
    label: "Open Monitor",
    description: "Simulated telemetry",
    icon: "monitoring",
  },
  {
    value: "terminal",
    label: "Open Terminal",
    description: "In-memory demo shell",
    icon: "terminal",
  },
]

export function ComponentExplorerApp({ windowId }: DesktopAppProps) {
  const { toast } = useToast()
  const [name, setName] = React.useState("Workspace 1")
  const [search, setSearch] = React.useState("")
  const [density, setDensity] = React.useState("comfortable")
  const [command, setCommand] = React.useState("files")
  const [showHidden, setShowHidden] = React.useState(true)
  const [notifications, setNotifications] = React.useState(false)
  const [slider, setSlider] = React.useState<number[]>([64])
  const sliderRef = React.useRef<HTMLSpanElement>(null)

  const progress = slider[0] ?? 64

  React.useEffect(() => {
    const thumb = sliderRef.current?.querySelector<HTMLElement>('[role="slider"]')
    thumb?.setAttribute("aria-label", "Preview progress")
  }, [])

  return (
    <AppLayout
      header={
        <AppHeader
          icon="widgets"
          title="Component explorer"
          subtitle="WUI primitives · interactive"
          actions={
            <Badge variant="neutral" dot>
              Gallery
            </Badge>
          }
        />
      }
      statusBar={
        <StatusBar leading="Component gallery" trailing="Interactive fixture">
          Buttons · inputs · selection · feedback
        </StatusBar>
      }
      data-window-id={windowId}
    >
      <div className="wui-scroll min-h-0 flex-1 overflow-y-auto bg-surface-container-lowest p-3">
        <div className="flex flex-col gap-3">
          <GallerySection
            title="Buttons"
            description="Semantic variants and three density-aware sizes."
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <Button size="sm" icon="add">
                Create workspace
              </Button>
              <Button size="sm" variant="secondary">
                Duplicate
              </Button>
              <Button size="sm" variant="outline" icon="download">
                Export
              </Button>
              <Button size="sm" variant="ghost">
                Dismiss
              </Button>
              <Button size="sm" variant="destructive">
                Remove
              </Button>
              <IconButton
                icon="more_horiz"
                label="More button actions"
                size="icon-sm"
                variant="ghost"
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Button size="sm" variant="outline">
                Small
              </Button>
              <Button variant="outline">Default</Button>
              <Button size="lg" variant="outline">
                Large
              </Button>
              <ButtonGroup>
                <Button size="sm" variant="outline">
                  Grid
                </Button>
                <Button size="sm" variant="outline">
                  List
                </Button>
                <Button size="sm" variant="outline">
                  Board
                </Button>
              </ButtonGroup>
              <Button
                size="sm"
                variant="default"
                icon="notifications_active"
                onClick={() =>
                  toast({
                    title: "Toast delivered",
                    description: "Toasts are scoped to the playground desktop.",
                    tone: "success",
                  })
                }
              >
                Show toast
              </Button>
            </div>
          </GallerySection>

          <GallerySection
            title="Inputs"
            description="Controlled fields with sentence-case labels and accessible descriptions."
          >
            <div className="grid gap-3 @[700px]:grid-cols-2">
              <Field
                label="Workspace name"
                htmlFor="gallery-name"
                description="Shown in the workspace switcher."
              >
                <Input
                  id="gallery-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Name this workspace"
                />
              </Field>
              <Field label="Search components" htmlFor="gallery-search">
                <SearchInput
                  id="gallery-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onClear={() => setSearch("")}
                  placeholder="Search the gallery…"
                  aria-label="Search components"
                />
              </Field>
              <Field
                label="Density"
                htmlFor="gallery-density"
                description="Preview a different row rhythm."
              >
                <Select value={density} onValueChange={setDensity}>
                  <SelectTrigger id="gallery-density">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="touch">Touch</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label="Command"
                htmlFor="gallery-command"
                description="Searchable single select."
              >
                <Combobox
                  id="gallery-command"
                  options={commandOptions}
                  value={command}
                  onValueChange={setCommand}
                  placeholder="Choose a command"
                  searchPlaceholder="Search commands…"
                  aria-label="Command"
                />
              </Field>
            </div>
          </GallerySection>

          <GallerySection
            title="Selection"
            description="Checkbox, switch and slider controls with full-row labels."
          >
            <div className="grid gap-2 @[700px]:grid-cols-2">
              <div className="rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-low px-1">
                <Choice
                  control="checkbox"
                  label="Show hidden files"
                  description="Include dotfiles in the demo browser."
                  checked={showHidden}
                  onCheckedChange={setShowHidden}
                />
                <Choice
                  control="switch"
                  label="Desktop notifications"
                  description="Allow demo toasts from fixture apps."
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>
              <div className="flex flex-col justify-center gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container-low p-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="gallery-slider" className="text-body text-on-surface">
                    Preview progress
                  </label>
                  <span className="tabular text-body-sm text-on-surface-variant">{progress}%</span>
                </div>
                <Slider
                  ref={sliderRef}
                  id="gallery-slider"
                  value={slider}
                  onValueChange={setSlider}
                  min={0}
                  max={100}
                  step={1}
                  aria-label="Preview progress"
                />
                <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                  <Checkbox
                    id="gallery-check-inline"
                    checked={showHidden}
                    onCheckedChange={(checked) => setShowHidden(checked === true)}
                    aria-label="Show hidden files"
                  />
                  <label htmlFor="gallery-check-inline">Inline checkbox</label>
                  <Switch
                    id="gallery-switch-inline"
                    checked={notifications}
                    onCheckedChange={setNotifications}
                    aria-label="Desktop notifications"
                    className="ml-auto"
                  />
                </div>
              </div>
            </div>
          </GallerySection>

          <GallerySection title="Feedback" description="Badges, keycaps and determinate progress.">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral">Neutral</Badge>
              <Badge variant="primary">Primary</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="tertiary">Tertiary</Badge>
              <Badge variant="success" dot>
                Success
              </Badge>
              <Badge variant="warning" dot>
                Warning
              </Badge>
              <Badge variant="error" dot>
                Error
              </Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </div>
              <div className="flex items-center gap-1">
                <Kbd>Shift</Kbd>
                <Kbd>Enter</Kbd>
              </div>
              <div className="flex min-w-48 flex-1 items-center gap-2">
                <Progress value={progress} aria-label="Preview progress" className="flex-1" />
                <span className="tabular text-body-sm text-on-surface-variant">{progress}%</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                icon="info"
                onClick={() =>
                  toast({
                    title: "Progress updated",
                    description: `The preview is at ${progress}%. This is fixture state.`,
                    tone: "default",
                  })
                }
              >
                Report progress
              </Button>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-[var(--wui-radius-md)] border border-outline-variant/60 bg-surface-container/40 px-3 py-2 text-body-sm text-on-surface-variant">
              <Icon name="info" size={16} />
              Every control here is a real WUI component; the data it shows is fixture content.
            </div>
          </GallerySection>
        </div>
      </div>
    </AppLayout>
  )
}

function GallerySection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest">
      <div className="border-b border-outline-variant/60 px-3 py-2">
        <h2 className="text-title font-medium text-on-surface">{title}</h2>
        <p className="text-body-sm text-on-surface-variant">{description}</p>
      </div>
      <div className="p-3">{children}</div>
    </section>
  )
}
