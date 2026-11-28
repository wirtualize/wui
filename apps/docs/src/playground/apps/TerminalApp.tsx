import * as React from "react"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  StatusBar,
  TerminalView,
  type TerminalLine,
} from "@wirtualize/wui"
import { useDesktop, type DesktopAppProps } from "@wirtualize/wui-desktop"

type LineDraft = Pick<TerminalLine, "kind" | "text">

const neofetchArt = `+------------------------------+
|   W  U  I   ·   Wirtualize   |
|   React desktop interface    |
+------------------------------+`

const bootLines: LineDraft[] = [
  { kind: "success", text: "WUI terminal · demo session" },
  { kind: "output", text: "In-memory interpreter. No shell, filesystem or host access." },
  { kind: "output", text: "Type 'help' to list commands." },
]

const helpLines: LineDraft[] = [
  { kind: "output", text: "Available commands:" },
  { kind: "output", text: "  help              List available commands" },
  { kind: "output", text: "  about             Describe WUI and this demo" },
  { kind: "output", text: "  date              Print the current browser date and time" },
  { kind: "output", text: "  echo <text>       Print text back to the terminal" },
  { kind: "output", text: "  neofetch          Print a small WUI system card" },
  { kind: "output", text: "  theme <light|dark> Set the playground desktop theme" },
  { kind: "output", text: "  clear             Clear the terminal output" },
  { kind: "output", text: "Commands run in memory and never reach an operating system." },
]

export function TerminalApp({ windowId }: DesktopAppProps) {
  const { appearance, setAppearance, state } = useDesktop()
  const counter = React.useRef(0)
  const surfaceRef = React.useRef<HTMLDivElement>(null)
  const [lines, setLines] = React.useState<TerminalLine[]>(() =>
    bootLines.map((line) => {
      counter.current += 1
      return { ...line, id: `terminal-${counter.current}` }
    }),
  )

  React.useEffect(() => {
    const input = surfaceRef.current?.querySelector<HTMLInputElement>("#wui-terminal-input")
    input?.focus()
  }, [])

  const appendLines = (drafts: LineDraft[]) => {
    setLines((current) => [
      ...current,
      ...drafts.map((draft) => {
        counter.current += 1
        return { ...draft, id: `terminal-${counter.current}` }
      }),
    ])
  }

  const clearOutput = () => setLines([])

  const handleCommand = (raw: string) => {
    const command = raw.trim()
    if (!command) return

    const [namePart, ...args] = command.split(/\s+/)
    const name = (namePart ?? "").toLowerCase()
    appendLines([{ kind: "command", text: command }])

    switch (name) {
      case "help":
        appendLines(helpLines)
        break
      case "about":
        appendLines([
          { kind: "success", text: "WUI 0.1.0 · Wirtualize WUI" },
          {
            kind: "output",
            text: "A React-first desktop interface kit with framework-independent tokens.",
          },
          { kind: "output", text: "This terminal is part of the documentation playground." },
          { kind: "output", text: "All files, windows and values in the demo are fixtures." },
        ])
        break
      case "date":
        appendLines([
          {
            kind: "output",
            text: new Intl.DateTimeFormat(undefined, {
              dateStyle: "full",
              timeStyle: "long",
            }).format(new Date()),
          },
        ])
        break
      case "echo": {
        const text = command.replace(/^echo\s*/i, "")
        appendLines([{ kind: "output", text: text || " " }])
        break
      }
      case "clear":
        clearOutput()
        break
      case "neofetch":
        appendLines([
          { kind: "success", text: neofetchArt },
          { kind: "output", text: `OS        Demo documentation playground` },
          { kind: "output", text: `Shell     wui-in-memory` },
          { kind: "output", text: `Theme     ${appearance.theme}` },
          { kind: "output", text: `Density   ${appearance.density}` },
          { kind: "output", text: `Windows   ${state.windows.length} open in the demo` },
          { kind: "output", text: "No host or WebMachine information was read." },
        ])
        break
      case "theme": {
        const requested = args[0]?.toLowerCase()
        if (requested !== "light" && requested !== "dark") {
          appendLines([
            { kind: "error", text: "Usage: theme <light|dark>" },
            { kind: "output", text: "The theme command updates this playground desktop only." },
          ])
          break
        }
        setAppearance({ theme: requested })
        appendLines([{ kind: "success", text: `Theme set to ${requested}.` }])
        break
      }
      default:
        appendLines([
          { kind: "error", text: `Unknown command: ${name}` },
          { kind: "output", text: "Type 'help' to list the available commands." },
        ])
    }
  }

  return (
    <AppLayout
      header={
        <AppHeader
          icon="terminal"
          title="Terminal"
          subtitle="In-memory demo shell"
          actions={
            <>
              <Badge variant="warning" dot>
                No OS access
              </Badge>
              <Button size="sm" variant="outline" icon="delete_sweep" onClick={clearOutput}>
                Clear output
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          leading="Demo shell"
          trailing={<span className="tabular">Theme: {appearance.theme}</span>}
        >
          <span>In-memory commands only · filesystem and host access are unavailable</span>
        </StatusBar>
      }
      data-window-id={windowId}
    >
      <div ref={surfaceRef} className="flex min-h-0 flex-1 flex-col">
        <TerminalView
          lines={lines}
          prompt="$"
          cwd="~"
          inputLabel="Terminal command"
          onSubmit={handleCommand}
          className="min-h-0 flex-1"
        />
      </div>
    </AppLayout>
  )
}
