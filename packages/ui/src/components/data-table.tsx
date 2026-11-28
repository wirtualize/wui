import * as React from "react"
import { cn } from "../lib/cn"
import { Icon } from "../lib/icon"
import { Checkbox } from "./selection"
import { EmptyState } from "./layout"

export interface DataColumn<T> {
  id: string
  header: React.ReactNode
  cell: (row: T, index: number) => React.ReactNode
  sortValue?: (row: T) => string | number
  align?: "start" | "center" | "end"
  width?: string
  className?: string
  headerClassName?: string
}

export interface DataTableProps<T> {
  columns: DataColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  ariaLabel: string
  caption?: string
  selectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  onRowOpen?: (row: T) => void
  emptyTitle?: string
  emptyDescription?: string
  dense?: boolean
  className?: string
  rowClassName?: (row: T) => string | undefined
}

type SortState = { column: string; direction: "asc" | "desc" } | null

/**
 * Accessible data table with optional multi-selection, sorting and row
 * activation. Cells are supplied as render functions so domain data stays
 * outside the component.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  ariaLabel,
  caption,
  selectedIds,
  onSelectedIdsChange,
  onRowOpen,
  emptyTitle = "No items",
  emptyDescription = "There is nothing to show here yet.",
  dense,
  className,
  rowClassName,
}: DataTableProps<T>) {
  const [sort, setSort] = React.useState<SortState>(null)
  const selectable = selectedIds !== undefined && onSelectedIdsChange !== undefined

  const sortedRows = React.useMemo(() => {
    if (!sort) return rows
    const column = columns.find((candidate) => candidate.id === sort.column)
    if (!column?.sortValue) return rows
    const factor = sort.direction === "asc" ? 1 : -1
    return [...rows].sort((a, b) => {
      const left = column.sortValue!(a)
      const right = column.sortValue!(b)
      if (typeof left === "number" && typeof right === "number") return (left - right) * factor
      return String(left).localeCompare(String(right)) * factor
    })
  }, [columns, rows, sort])

  const toggleSort = (column: DataColumn<T>) => {
    if (!column.sortValue) return
    setSort((current) => {
      if (current?.column !== column.id) return { column: column.id, direction: "asc" }
      if (current.direction === "asc") return { column: column.id, direction: "desc" }
      return null
    })
  }

  const allIds = sortedRows.map(getRowId)
  const allSelected = selectable && allIds.length > 0 && allIds.every((id) => selectedIds!.includes(id))
  const someSelected = selectable && allIds.some((id) => selectedIds!.includes(id)) && !allSelected

  const toggleAll = () => {
    if (!selectable) return
    onSelectedIdsChange!(allSelected ? [] : allIds)
  }

  const toggleRow = (id: string) => {
    if (!selectable) return
    onSelectedIdsChange!(
      selectedIds!.includes(id) ? selectedIds!.filter((value) => value !== id) : [...selectedIds!, id],
    )
  }

  const cellPad = dense ? "px-2 py-1" : "px-3 py-2"

  return (
    <div className={cn("wui-scroll relative w-full overflow-auto", className)}>
      <table
        aria-label={ariaLabel}
        className="w-full min-w-[520px] border-collapse text-left text-body"
      >
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="sticky top-0 z-10 bg-surface-container-low">
          <tr className="border-b border-outline-variant/60">
            {selectable ? (
              <th scope="col" className={cn("w-9", cellPad)}>
                <Checkbox
                  checked={allSelected ? true : someSelected ? "indeterminate" : false}
                  onCheckedChange={toggleAll}
                  aria-label={allSelected ? "Deselect all rows" : "Select all rows"}
                />
              </th>
            ) : null}
            {columns.map((column) => {
              const active = sort?.column === column.id
              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                  style={column.width ? { width: column.width } : undefined}
                  className={cn(
                    "h-9 text-label font-medium text-on-surface-variant",
                    cellPad,
                    column.align === "end" && "text-right",
                    column.align === "center" && "text-center",
                    column.headerClassName,
                  )}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column)}
                      className="wui-focus inline-flex items-center gap-1 rounded-sm hover:text-on-surface"
                    >
                      {column.header}
                      <Icon
                        name={active ? (sort.direction === "asc" ? "arrow_upward" : "arrow_downward") : "unfold_more"}
                        size={14}
                        className={cn(!active && "opacity-50")}
                      />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)}>
                <EmptyState title={emptyTitle} description={emptyDescription} icon="table_rows" />
              </td>
            </tr>
          ) : (
            sortedRows.map((row, index) => {
              const id = getRowId(row)
              const selected = selectable && selectedIds!.includes(id)
              return (
                <tr
                  key={id}
                  data-state={selected ? "selected" : undefined}
                  tabIndex={onRowOpen ? 0 : undefined}
                  onClick={() => onRowOpen?.(row)}
                  onKeyDown={(event) => {
                    if (onRowOpen && event.key === "Enter") {
                      event.preventDefault()
                      onRowOpen(row)
                    }
                  }}
                  className={cn(
                    "border-b border-outline-variant/30 transition-colors duration-100",
                    "hover:bg-surface-container/60 data-[state=selected]:bg-primary-container/40",
                    onRowOpen && "wui-focus cursor-pointer",
                    rowClassName?.(row),
                  )}
                >
                  {selectable ? (
                    <td className={cellPad} onClick={(event) => event.stopPropagation()}>
                      <Checkbox
                        checked={selected}
                        onCheckedChange={() => toggleRow(id)}
                        aria-label={`Select row ${index + 1}`}
                      />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        "text-on-surface",
                        cellPad,
                        column.align === "end" && "text-right",
                        column.align === "center" && "text-center",
                        column.className,
                      )}
                    >
                      {column.cell(row, index)}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
