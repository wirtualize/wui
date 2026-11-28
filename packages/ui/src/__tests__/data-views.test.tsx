import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import {
  DataTable,
  type DataColumn,
  FileBrowser,
  type FileItem,
  NavigationList,
  type NavigationItem,
  SettingsRow,
  Switch,
  TreeView,
  type TreeNode,
} from "../index"

interface Person {
  id: string
  name: string
  score: number
}

const people: Person[] = [
  { id: "b", name: "Bravo", score: 2 },
  { id: "a", name: "Alpha", score: 3 },
  { id: "c", name: "Charlie", score: 1 },
]

const columns: DataColumn<Person>[] = [
  { id: "name", header: "Name", sortValue: (person) => person.name, cell: (person) => person.name },
  {
    id: "score",
    header: "Score",
    align: "end",
    sortValue: (person) => person.score,
    cell: (person) => person.score,
  },
]

const table = () => screen.getByRole("table", { name: "People" })

const rowTexts = (): string[] =>
  within(table())
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent ?? "")

function SelectableTable({ onRowOpen }: { onRowOpen?: (person: Person) => void }) {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  return (
    <DataTable
      ariaLabel="People"
      columns={columns}
      rows={people}
      getRowId={(person) => person.id}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
      onRowOpen={onRowOpen}
    />
  )
}

describe("DataTable", () => {
  it("renders rows and sorts ascending, descending and back to source order", async () => {
    const user = userEvent.setup()
    render(
      <DataTable ariaLabel="People" columns={columns} rows={people} getRowId={(person) => person.id} />,
    )

    expect(rowTexts()).toEqual(["Bravo", "Alpha", "Charlie"])
    const nameHeader = screen.getByRole("columnheader", { name: "Name" })
    expect(nameHeader).not.toHaveAttribute("aria-sort")

    await user.click(screen.getByRole("button", { name: "Name" }))
    expect(rowTexts()).toEqual(["Alpha", "Bravo", "Charlie"])
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending")

    await user.click(screen.getByRole("button", { name: "Name" }))
    expect(rowTexts()).toEqual(["Charlie", "Bravo", "Alpha"])
    expect(nameHeader).toHaveAttribute("aria-sort", "descending")

    await user.click(screen.getByRole("button", { name: "Name" }))
    expect(rowTexts()).toEqual(["Bravo", "Alpha", "Charlie"])
    expect(nameHeader).not.toHaveAttribute("aria-sort")
  })

  it("sorts numeric columns numerically", async () => {
    const user = userEvent.setup()
    render(
      <DataTable ariaLabel="People" columns={columns} rows={people} getRowId={(person) => person.id} />,
    )

    await user.click(screen.getByRole("button", { name: "Score" }))
    expect(rowTexts()).toEqual(["Charlie", "Bravo", "Alpha"])
  })

  it("opens rows on click and Enter", async () => {
    const user = userEvent.setup()
    const onRowOpen = vi.fn()
    render(
      <DataTable
        ariaLabel="People"
        columns={columns}
        rows={people}
        getRowId={(person) => person.id}
        onRowOpen={onRowOpen}
      />,
    )

    const rows = within(table()).getAllByRole("row").slice(1)
    await user.click(rows[0]!)
    expect(onRowOpen).toHaveBeenCalledWith(people[0])

    rows[1]!.focus()
    await user.keyboard("{Enter}")
    expect(onRowOpen).toHaveBeenCalledWith(people[1])
  })

  it("selects one row, reports an indeterminate header, then selects all", async () => {
    const user = userEvent.setup()
    render(<SelectableTable />)

    const header = screen.getByRole("checkbox", { name: "Select all rows" })
    expect(header).not.toBeChecked()

    await user.click(screen.getByRole("checkbox", { name: "Select row 1" }))
    expect(screen.getByRole("checkbox", { name: "Select row 1" })).toBeChecked()
    expect(header).toBePartiallyChecked()

    await user.click(header)
    expect(screen.getByRole("checkbox", { name: "Deselect all rows" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Select row 1" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Select row 2" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Select row 3" })).toBeChecked()

    await user.click(screen.getByRole("checkbox", { name: "Deselect all rows" }))
    expect(screen.getByRole("checkbox", { name: "Select row 1" })).not.toBeChecked()
  })

  it("does not open a row when its selection checkbox is clicked", async () => {
    const user = userEvent.setup()
    const onRowOpen = vi.fn()
    render(<SelectableTable onRowOpen={onRowOpen} />)

    await user.click(screen.getByRole("checkbox", { name: "Select row 1" }))
    expect(onRowOpen).not.toHaveBeenCalled()
  })

  it("renders an empty state with no rows", () => {
    render(
      <DataTable<Person>
        ariaLabel="People"
        columns={columns}
        rows={[]}
        getRowId={(person) => person.id}
        emptyTitle="Nobody here"
        emptyDescription="Add a person to get started."
      />,
    )
    expect(screen.getByText("Nobody here")).toBeInTheDocument()
    expect(screen.getByText("Add a person to get started.")).toBeInTheDocument()
  })
})

describe("NavigationList", () => {
  const items: NavigationItem[] = [
    { id: "appearance", label: "Appearance" },
    { id: "network", label: "Network" },
    { id: "about", label: "About" },
  ]

  function NavigationHarness() {
    const [value, setValue] = React.useState("appearance")
    return <NavigationList items={items} value={value} onValueChange={setValue} label="Settings sections" />
  }

  const navItem = (label: string): HTMLElement => {
    const element = screen.getByText(label).closest<HTMLElement>("[role='listitem']")
    if (!element) throw new Error(`Missing navigation item ${label}`)
    return element
  }

  it("changes selection on click and with arrow keys", async () => {
    const user = userEvent.setup()
    render(<NavigationHarness />)

    const appearance = navItem("Appearance")
    const network = navItem("Network")
    const about = navItem("About")
    expect(appearance).toHaveAttribute("aria-current", "page")

    await user.click(network)
    expect(network).toHaveAttribute("aria-current", "page")

    network.focus()
    await user.keyboard("{ArrowDown}")
    expect(about).toHaveAttribute("aria-current", "page")
    expect(about).toHaveFocus()

    await user.keyboard("{ArrowDown}")
    expect(appearance).toHaveAttribute("aria-current", "page")

    await user.keyboard("{End}")
    expect(about).toHaveAttribute("aria-current", "page")

    await user.keyboard("{Home}")
    expect(appearance).toHaveAttribute("aria-current", "page")
  })
})

describe("TreeView", () => {
  const nodes: TreeNode[] = [
    {
      id: "root",
      label: "Workspace",
      children: [
        {
          id: "docs",
          label: "Documents",
          children: [{ id: "notes", label: "notes.txt" }],
        },
        { id: "images", label: "Images" },
      ],
    },
  ]

  function TreeHarness({ defaultExpanded = [] }: { defaultExpanded?: string[] }) {
    const [selectedId, setSelectedId] = React.useState("root")
    return (
      <TreeView
        nodes={nodes}
        selectedId={selectedId}
        onSelect={setSelectedId}
        defaultExpanded={defaultExpanded}
        label="Workspace files"
      />
    )
  }

  it("expands and collapses folders on click", async () => {
    const user = userEvent.setup()
    render(<TreeHarness />)
    const root = screen.getByRole("treeitem", { name: "Workspace" })

    expect(root).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("treeitem", { name: "Documents" })).not.toBeInTheDocument()

    await user.click(root)
    expect(root).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("treeitem", { name: "Documents" })).toBeInTheDocument()

    await user.click(root)
    expect(root).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("treeitem", { name: "Documents" })).not.toBeInTheDocument()
  })

  it("navigates the visible tree with arrow, Home and End keys", async () => {
    const user = userEvent.setup()
    render(<TreeHarness defaultExpanded={["root", "docs"]} />)

    const root = screen.getByRole("treeitem", { name: "Workspace" })
    const documents = screen.getByRole("treeitem", { name: "Documents" })
    const notes = screen.getByRole("treeitem", { name: "notes.txt" })
    const images = screen.getByRole("treeitem", { name: "Images" })
    expect(root).toHaveAttribute("aria-expanded", "true")

    root.focus()
    await user.keyboard("{ArrowDown}")
    expect(documents).toHaveAttribute("aria-selected", "true")
    expect(documents).toHaveFocus()

    await user.keyboard("{ArrowDown}")
    expect(notes).toHaveAttribute("aria-selected", "true")

    await user.keyboard("{ArrowUp}")
    expect(documents).toHaveAttribute("aria-selected", "true")

    await user.keyboard("{End}")
    expect(images).toHaveAttribute("aria-selected", "true")

    await user.keyboard("{Home}")
    expect(root).toHaveAttribute("aria-selected", "true")
  })

  it("expands with ArrowRight and collapses with ArrowLeft", async () => {
    const user = userEvent.setup()
    render(<TreeHarness />)

    const root = screen.getByRole("treeitem", { name: "Workspace" })
    root.focus()
    await user.keyboard("{ArrowRight}")
    expect(root).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("treeitem", { name: "Documents" })).toBeInTheDocument()

    await user.keyboard("{ArrowLeft}")
    expect(root).toHaveAttribute("aria-expanded", "false")
  })
})

const files: FileItem[] = [
  { id: "report", name: "report.pdf", kind: "file", mime: "application/pdf", size: 2048, modified: "Today" },
  { id: "notes", name: "notes.txt", kind: "file", mime: "text/plain", size: 1024, modified: "Yesterday" },
  { id: "documents", name: "Documents", kind: "folder", modified: "Monday" },
]

function FileBrowserHarness({ initialSelected = [] }: { initialSelected?: string[] }) {
  const [selectedIds, setSelectedIds] = React.useState<string[]>(initialSelected)
  return (
    <FileBrowser
      files={files}
      path={[{ id: "home", label: "Home" }]}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
    />
  )
}

describe("FileBrowser", () => {
  it("filters files by name and clears the filter", async () => {
    const user = userEvent.setup()
    render(<FileBrowserHarness />)

    const filter = screen.getByRole("searchbox", { name: "Filter files" })
    await user.type(filter, "report")

    expect(screen.getByRole("option", { name: /report\.pdf/ })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: /notes\.txt/ })).toBeNull()
    expect(screen.getByText("1 items")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(screen.getAllByRole("option")).toHaveLength(3)
    expect(screen.getByText("3 items")).toBeInTheDocument()
  })

  it("shows a no-match state for an unmatched filter", async () => {
    const user = userEvent.setup()
    render(<FileBrowserHarness />)
    await user.type(screen.getByRole("searchbox", { name: "Filter files" }), "zzz")
    expect(screen.getByText("No matching files")).toBeInTheDocument()
  })

  it("switches between grid and list views", async () => {
    const user = userEvent.setup()
    render(<FileBrowserHarness />)

    expect(screen.getByRole("listbox", { name: "Files" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "List view" }))

    expect(screen.getByRole("table", { name: "Files" })).toBeInTheDocument()
    expect(screen.queryByRole("listbox", { name: "Files" })).toBeNull()
    expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true")

    await user.click(screen.getByRole("button", { name: "Grid view" }))
    expect(screen.getByRole("listbox", { name: "Files" })).toBeInTheDocument()
  })

  it("reports the selected file count and size", async () => {
    const user = userEvent.setup()
    render(<FileBrowserHarness />)

    await user.click(screen.getByRole("option", { name: /notes\.txt/ }))
    expect(screen.getByRole("option", { name: /notes\.txt/ })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("1 selected · 1 KB")).toBeInTheDocument()

    await user.click(screen.getByRole("option", { name: /report\.pdf/ }))
    expect(screen.getByText("2 selected · 3 KB")).toBeInTheDocument()
  })

  it("renders an empty folder state", () => {
    render(<FileBrowser files={[]} path={[{ id: "home", label: "Home" }]} />)
    expect(screen.getByText("This folder is empty")).toBeInTheDocument()
  })
})

describe("SettingsRow", () => {
  it("associates its label with the supplied control", () => {
    render(
      <SettingsRow
        label="Enable sync"
        description="Keep files up to date"
        htmlFor="sync"
        control={<Switch id="sync" />}
      />,
    )

    const control = screen.getByRole("switch", { name: "Enable sync" })
    expect(control).toHaveAttribute("id", "sync")
    expect(screen.getByText("Keep files up to date")).toBeInTheDocument()
  })
})
