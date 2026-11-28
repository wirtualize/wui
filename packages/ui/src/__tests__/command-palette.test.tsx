import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { CommandPalette, type CommandItem } from "../index"

interface HarnessProps {
  onSelect: (id: string) => void
  initialOpen?: boolean
}

function Harness({ onSelect, initialOpen = true }: HarnessProps) {
  const [open, setOpen] = React.useState(initialOpen)
  const [lastSelected, setLastSelected] = React.useState("none")
  const items = React.useMemo<CommandItem[]>(
    () => [
      {
        id: "files",
        label: "Files",
        description: "Browse documents",
        category: "Applications",
        keywords: ["finder"],
        onSelect: () => {
          setLastSelected("files")
          onSelect("files")
        },
      },
      {
        id: "terminal",
        label: "Terminal",
        description: "Run commands",
        category: "Applications",
        onSelect: () => {
          setLastSelected("terminal")
          onSelect("terminal")
        },
      },
      {
        id: "settings",
        label: "Settings",
        category: "Desktop",
        onSelect: () => {
          setLastSelected("settings")
          onSelect("settings")
        },
      },
      {
        id: "theme",
        label: "Switch theme",
        category: "Desktop",
        onSelect: () => {
          setLastSelected("theme")
          onSelect("theme")
        },
      },
    ],
    [onSelect],
  )

  return (
    <>
      <output data-testid="status">{open ? "open" : "closed"}</output>
      <output data-testid="selected">{lastSelected}</output>
      {open ? null : (
        <button type="button" onClick={() => setOpen(true)}>
          Reopen launcher
        </button>
      )}
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
    </>
  )
}

describe("CommandPalette", () => {
  it("opens with the search input focused", async () => {
    render(<Harness onSelect={vi.fn()} />)

    const dialog = await screen.findByRole("dialog", { name: "Command launcher" })
    expect(dialog).toBeInTheDocument()
    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    expect(input).toHaveAttribute("aria-expanded", "true")
    expect(input).toHaveAttribute("aria-autocomplete", "list")
  })

  it("shows grouped categories", () => {
    render(<Harness onSelect={vi.fn()} />)

    expect(screen.getByText("Applications")).toBeInTheDocument()
    expect(screen.getByText("Desktop")).toBeInTheDocument()
    expect(screen.getAllByRole("option")).toHaveLength(4)
  })

  it("filters items fuzzily as the user types", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    await user.type(input, "term")

    expect(screen.getByRole("option", { name: /Terminal/ })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: /Files/ })).toBeNull()
    expect(screen.queryByRole("option", { name: /Settings/ })).toBeNull()
  })

  it("matches descriptions as searchable keywords", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    await user.type(input, "documents")

    expect(screen.getByRole("option", { name: /Files/ })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: /Terminal/ })).toBeNull()
  })

  it("selects with ArrowDown and Enter, then closes", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Harness onSelect={onSelect} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    const options = screen.getAllByRole("option")
    expect(options.map((option) => option.textContent)).toHaveLength(4)

    await user.keyboard("{ArrowDown}{Enter}")

    expect(onSelect).toHaveBeenCalledWith("settings")
    expect(screen.getByTestId("status")).toHaveTextContent("closed")
    expect(screen.getByTestId("selected")).toHaveTextContent("settings")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("wraps selection with ArrowUp and supports Home/End", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    // Results are flat-ranked (Files, Settings, Switch theme, Terminal) even
    // though the DOM groups them by category.
    const files = screen.getByRole("option", { name: /Files/ })
    const terminal = screen.getByRole("option", { name: /Terminal/ })

    await user.keyboard("{ArrowUp}")
    expect(input).toHaveAttribute("aria-activedescendant", terminal.id)

    await user.keyboard("{Home}")
    expect(input).toHaveAttribute("aria-activedescendant", files.id)

    await user.keyboard("{End}")
    expect(input).toHaveAttribute("aria-activedescendant", terminal.id)
  })

  it("selects an item by clicking", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Harness onSelect={onSelect} />)

    await screen.findByRole("dialog", { name: "Command launcher" })
    await user.click(screen.getByRole("option", { name: /Terminal/ }))

    expect(onSelect).toHaveBeenCalledWith("terminal")
    expect(screen.getByTestId("status")).toHaveTextContent("closed")
  })

  it("shows an empty state when nothing matches", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    await user.type(input, "zzzz")

    expect(screen.getByText("No matching commands")).toBeInTheDocument()
    expect(screen.queryByRole("option")).toBeNull()
  })

  it("closes with Escape", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    await user.keyboard("{Escape}")

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("closed"))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("tracks the active descendant on the combobox", async () => {
    const user = userEvent.setup()
    render(<Harness onSelect={vi.fn()} />)

    const input = screen.getByRole("combobox")
    await waitFor(() => expect(input).toHaveFocus())
    const files = screen.getByRole("option", { name: /Files/ })
    const settings = screen.getByRole("option", { name: /Settings/ })
    expect(input).toHaveAttribute("aria-activedescendant", files.id)
    expect(input.getAttribute("aria-controls")).toBe(files.closest("[role='listbox']")?.id)

    await user.keyboard("{ArrowDown}")
    expect(input).toHaveAttribute("aria-activedescendant", settings.id)
    expect(settings).toHaveAttribute("aria-selected", "true")
  })
})
