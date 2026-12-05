"use client"

import * as React from "react"

import {
  Dropdown,
  Header,
  Label,
  Modal,
  SearchField,
  type Selection,
  type SortDescriptor,
} from "@heroui/react"
import {
  ArrowDown,
  ArrowUp,
  ArrowDownWideNarrow,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Funnel,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react"

import {
  DataGrid as ProDataGrid,
  type DataGridColumn as ProDataGridColumn,
} from "@heroui-pro/react/data-grid"

import { cn } from "../lib/cn"
import {
  ContextMenuArea,
  type ContextMenuItem,
} from "./context-menu"


/**
 * The shell's data grid.
 *
 * It is the starter's own component; its table core is HeroUI Pro
 * `DataGrid`. Around it, this wrapper adds what a working list needs:
 *
 *   - a search box above the table, with Sort and Filter beside it and
 *     action buttons at the right;
 *   - sortable columns and a sticky header;
 *   - a checkbox on every row, and one in the header to select all; a
 *     click anywhere on a row selects it too;
 *   - a right-click menu on every row, with the actions of that row;
 *   - create, edit and delete, when the screen describes its fields
 *     (delete asks in a dialog first);
 *   - a row count and pages.
 *
 * The table floats on the page: the grid draws no card around it. It fills
 * the height it is given and scrolls inside itself. Every row stays on one
 * line; long text is cut with an ellipsis.
 *
 * A grid starts with few columns, so it fits the page. The Columns menu
 * shows the rest; with enough of them the table grows wider than the page
 * and scrolls sideways.
 *
 * One grid serves every application. A screen describes its columns and
 * hands over its rows; the grid does the rest.
 *
 * Create, edit and delete change the rows held in this component only. They
 * do not save, because there is no backend yet. When there is one, pass
 * `onRowsChange` and write the change through the data layer there.
 */

type DataGridColumn<T> = {
  id: string
  header: string
  /** What the cell shows. */
  cell: (row: T) => React.ReactNode
  /** The value to sort by. A column without it is not sortable. */
  sortValue?: (row: T) => string | number | null
  /**
   * The value to filter by. A column with it appears in the Filter menu,
   * with one choice for each value found in the rows.
   */
  filterValue?: (row: T) => string
  /** Start hidden. The reader can show the column from the Columns menu. */
  defaultHidden?: boolean
  /**
   * The share of the table width, as a CSS width: "40%". Columns without it
   * share what is left equally.
   */
  width?: string
  /** Right-align the column. Use it for numbers. */
  align?: "end"
  /** The column that names the row, for screen readers. One per grid. */
  isRowHeader?: boolean
  className?: string
}

/** One input in the create and edit form. */
type DataGridField<T> = {
  id: string
  label: string
  /** Read the value out of a row, as text. */
  get: (row: T) => string
  /** Return a copy of the row with the new value. */
  set: (row: T, value: string) => T
  required?: boolean
  /** A fixed list of choices. The field becomes a select. */
  options?: { value: string; label: string }[]
  type?: "text" | "number" | "date" | "email"
}

type DataGridCrud<T> = {
  /** One row, in words: "project", "job posting". */
  singular: string
  fields: DataGridField<T>[]
  /** A blank row for the create form. It must carry a new, unique id. */
  blank: () => T
}

/** A sort the screen holds: a column id and a direction. */
type DataGridSort = { column: string; direction: "ascending" | "descending" }

/**
 * "The screen owns the view": the screen holds the search text and the sort
 * (for example in the page address) and hands over rows already searched,
 * filtered and sorted. The grid draws them in the order given.
 */
type DataGridView = {
  search: string
  onSearchChange: (value: string) => void
  sort: DataGridSort | null
  onSortChange: (sort: DataGridSort) => void
  /** With no rows, this button replaces "Clear search". */
  clear?: { label: string; onClear: () => void }
}

type DataGridProps<T> = {
  /** What the table holds, for screen readers: "Projects". */
  label: string
  rows: T[]
  columns: DataGridColumn<T>[]
  getRowId: (row: T) => string
  /** The text the search box matches against. Omit to hide the search box. */
  searchText?: (row: T) => string
  searchPlaceholder?: string
  /** More controls at the right of the toolbar, before the action buttons. */
  toolbar?: React.ReactNode
  pageSize?: number
  defaultSort?: { column: string; direction: "ascending" | "descending" }
  /** Row checkboxes. On by default. */
  selectable?: boolean
  /** Control the selection from outside. Omit both to let the grid hold it. */
  selectedKeys?: Set<string>
  onSelectionChange?: (keys: Set<string>) => void
  /** Describe the fields to turn on New, Edit and Delete. */
  crud?: DataGridCrud<T>
  /** Called after a create, edit or delete, with the new rows. */
  onRowsChange?: (rows: T[]) => void
  /** The word for the rows in the footer: "projects". */
  noun?: string
  /**
   * The screen's own actions for one row: Open, Send and so on. They show
   * first in the right-click menu, before the grid's Select, Edit and Delete.
   */
  rowActions?: (row: T) => ContextMenuItem[]
  /**
   * What the table shows when it has no rows at all: "No documents yet."
   * Without it, an empty table shows the no-match message.
   */
  emptyState?: React.ReactNode
  /**
   * The screen owns search and sort. The grid then does not search, filter
   * or sort `rows`; it shows `view.search`, draws the arrow for `view.sort`
   * and reports presses. It returns to page 1 whenever `rows` changes.
   * Without it the grid holds its own view.
   */
  view?: DataGridView
  /** A second toolbar row, directly under the search row, above the table. */
  filterBar?: React.ReactNode
  /**
   * Enter on a focused row runs this: the keyboard's way to a link the row
   * holds, because the grid moves focus by cell, not into a cell. A mouse
   * press or a tap does not run it. Without it, Enter does nothing.
   */
  onRowAction?: (row: T) => void
  className?: string
}

/**
 * The share of the table each column takes, in percent: its own `width`
 * when that is a percentage, and an equal part of what is left otherwise.
 */
function columnShares<T>(columns: DataGridColumn<T>[]): Map<string, number> {
  const fixed = columns.filter((c) => c.width?.trim().endsWith("%"))
  const used = fixed.reduce((sum, c) => sum + parseFloat(c.width!), 0)
  const rest = columns.length - fixed.length
  const each = rest > 0 ? Math.max(0, 100 - used) / rest : 0
  return new Map(
    columns.map((c) => [
      c.id,
      c.width?.trim().endsWith("%") ? parseFloat(c.width) : each,
    ]),
  )
}

/** A sort descriptor for no column: Pro stays controlled and never sorts. */
const NO_SORT: SortDescriptor = { column: "", direction: "ascending" }

/**
 * Touch targets. Below `sm` every control the grid draws is at least 44px:
 * buttons grow (`TOUCH_BOX`, `TOUCH_ROW`); small parts that cannot grow
 * without moving the layout (the checkboxes, the clear and close crosses)
 * get a larger invisible hit area (`TOUCH_HIT`). From `sm` up nothing
 * changes.
 */
const TOUCH_BOX = "max-sm:min-h-11 max-sm:min-w-11"
const TOUCH_ROW = "max-sm:min-h-11"
// The part must be positioned (relative or absolute) for the hit area.
const TOUCH_HIT =
  "max-sm:after:absolute max-sm:after:top-1/2 max-sm:after:left-1/2 max-sm:after:size-11 max-sm:after:-translate-x-1/2 max-sm:after:-translate-y-1/2 max-sm:after:content-['']"

/**
 * A toolbar button that is a round icon until the pointer or the keyboard
 * reaches it. Then it widens, with a short animation, to show its label.
 * A disabled button stays round.
 */
const ACTION =
  "button button--sm group/act inline-flex w-9 min-w-0 shrink-0 items-center justify-center overflow-hidden !gap-0 !p-0 outline-none transition-[background-color,color,box-shadow] hover:w-auto hover:!px-2.5 focus-visible:w-auto focus-visible:!px-2.5 aria-expanded:w-auto aria-expanded:!px-2.5 disabled:!w-9 disabled:!p-0 md:w-8 md:disabled:!w-8 " +
  TOUCH_BOX
const ACTION_LABEL =
  "max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-300 ease-out group-hover/act:ms-1.5 group-hover/act:me-1 group-hover/act:max-w-32 group-hover/act:opacity-100 group-focus-visible/act:ms-1.5 group-focus-visible/act:me-1 group-focus-visible/act:max-w-32 group-focus-visible/act:opacity-100 group-disabled/act:!m-0 group-disabled/act:!max-w-0 group-disabled/act:!opacity-0 motion-reduce:transition-none"

function ActionButton({
  icon,
  label,
  variant = "outline",
  ...props
}: {
  icon: React.ReactNode
  label: string
  variant?: "outline" | "primary" | "danger-soft"
} & Omit<React.ComponentProps<"button">, "children">) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={cn(ACTION, "button--" + variant, props.className)}
    >
      {icon}
      <span className={ACTION_LABEL}>{label}</span>
    </button>
  )
}


/** The surface of every dialog the grid opens: flat white, no blur. */
const DIALOG = "bg-surface"

/** The create and edit form, in a HeroUI modal. */
function RowForm<T>({
  crud,
  row,
  isNew,
  onClose,
  onSave,
}: {
  crud: DataGridCrud<T>
  row: T
  isNew: boolean
  onClose: () => void
  onSave: (row: T) => void
}) {
  const [draft, setDraft] = React.useState<T>(row)
  const [attempted, setAttempted] = React.useState(false)
  const missing = (field: DataGridField<T>) =>
    Boolean(field.required) && field.get(draft).trim() === ""

  return (
    // The backdrop holds the open state itself. A `<Modal>` root with no
    // trigger child makes React Aria warn "A PressResponder was rendered
    // without a pressable child".
    <Modal.Backdrop
      variant="opaque"
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
        <Modal.Container>
          <Modal.Dialog className={cn(DIALOG, "sm:max-w-[520px]")}>
            <Modal.CloseTrigger className={TOUCH_HIT} />
            <Modal.Header>
              <Modal.Heading>
                {isNew ? "New " : "Edit "}
                {crud.singular}
              </Modal.Heading>
            </Modal.Header>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (crud.fields.some(missing)) {
                  setAttempted(true)
                  return
                }
                onSave(draft)
              }}
            >
              <Modal.Body className="grid gap-4 sm:grid-cols-2">
                {crud.fields.map((field, i) => {
                  const invalid = attempted && missing(field)
                  const common = {
                    value: field.get(draft),
                    "data-invalid": invalid ? "true" : undefined,
                    "aria-invalid": invalid || undefined,
                    className: cn("input input--full-width", TOUCH_ROW),
                  }
                  return (
                    <label
                      key={field.id}
                      className={cn(
                        "flex flex-col gap-1.5",
                        // The first field names the row, so it gets the full width.
                        i === 0 && "sm:col-span-2",
                      )}
                    >
                      <span className="text-foreground text-[13px] font-medium">
                        {field.label}
                        {field.required ? (
                          <span aria-hidden className="text-danger">
                            {" "}
                            *
                          </span>
                        ) : null}
                      </span>
                      {field.options ? (
                        <select
                          {...common}
                          onChange={(event) =>
                            setDraft(field.set(draft, event.target.value))
                          }
                        >
                          {field.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...common}
                          type={field.type ?? "text"}
                          onChange={(event) =>
                            setDraft(field.set(draft, event.target.value))
                          }
                        />
                      )}
                      <span
                        data-visible={invalid ? "true" : undefined}
                        className="field-error"
                      >
                        {invalid ? "Enter a value." : ""}
                      </span>
                    </label>
                  )
                })}
              </Modal.Body>
              <Modal.Footer>
                <button
                  type="button"
                  onClick={onClose}
                  className={cn("button button--ghost button--md", TOUCH_ROW)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={cn("button button--primary button--md", TOUCH_ROW)}
                >
                  {isNew ? "Create" : "Save"}
                </button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
  )
}

function DataGrid<T extends object>({
  label,
  rows,
  columns,
  getRowId,
  searchText,
  searchPlaceholder = "Search",
  toolbar,
  pageSize = 25,
  defaultSort,
  selectable = true,
  selectedKeys,
  onSelectionChange,
  crud,
  onRowsChange,
  noun = "rows",
  rowActions,
  emptyState,
  view,
  filterBar,
  onRowAction,
  className,
}: DataGridProps<T>) {
  // True after Enter on a row until the next pointer press or other key, so a
  // press with the pointer never runs `onRowAction`. Listens only when the
  // screen passes `onRowAction`.
  const enterOnRow = React.useRef(false)
  const hasRowAction = onRowAction != null
  React.useEffect(() => {
    if (!hasRowAction) return
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as Element | null
      enterOnRow.current = event.key === "Enter" && !!target?.closest("tbody tr")
    }
    const onPointerDown = () => {
      enterOnRow.current = false
    }
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => {
      document.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("pointerdown", onPointerDown, true)
    }
  }, [hasRowAction])
  // The grid holds its own copy of the rows, so create, edit and delete show
  // at once. A new `rows` prop replaces the copy.
  const [data, setData] = React.useState<T[]>(rows)
  const [lastRows, setLastRows] = React.useState(rows)
  if (rows !== lastRows) {
    setLastRows(rows)
    setData(rows)
  }

  const [query, setQuery] = React.useState("")
  // "Clear search" puts the keyboard back in the search box.
  const searchInput = React.useRef<HTMLInputElement>(null)
  const [page, setPage] = React.useState(0)
  const [ownSort, setOwnSort] = React.useState<SortDescriptor | undefined>(
    defaultSort,
  )
  // With `view`, the screen holds the sort; the grid only reports presses.
  const sort: SortDescriptor | undefined = view ? (view.sort ?? undefined) : ownSort
  const setSort = (next: SortDescriptor) => {
    if (view) {
      view.onSortChange({ column: String(next.column), direction: next.direction })
      setPage(0)
    } else {
      setOwnSort(next)
    }
  }
  // With `view`, new rows (a new search, filter or sort) start at page 1.
  const [viewRows, setViewRows] = React.useState(rows)
  if (view && viewRows !== rows) {
    setViewRows(rows)
    setPage(0)
  }
  // Filter menu: for each column, the values that are switched on. A column
  // with nothing switched on does not filter.
  const [filters, setFilters] = React.useState<Record<string, Set<string>>>(
    {},
  )
  const filterColumns = columns.filter((column) => column.filterValue)
  const filterCount = Object.values(filters).reduce(
    (sum, values) => sum + values.size,
    0,
  )
  const sortColumns = columns.filter((column) => column.sortValue)

  // Columns menu: which columns are hidden. A grid starts minimal; showing
  // more columns can make the table wider than the page, and then it scrolls
  // sideways.
  const [hidden, setHidden] = React.useState<Set<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.id)),
  )
  const shown = columns.filter((column) => !hidden.has(column.id))
  const canHide = columns.some((column) => !column.isRowHeader)

  const [ownSelection, setOwnSelection] = React.useState<Set<string>>(
    () => new Set(),
  )
  const selection = selectedKeys ?? ownSelection
  const setSelection = onSelectionChange ?? setOwnSelection

  // The row in the form: a blank one for New, the selected one for Edit.
  const [form, setForm] = React.useState<{ row: T; isNew: boolean } | null>(
    null,
  )
  // Delete opens a dialog before it removes anything.
  const [deleting, setDeleting] = React.useState<Set<string> | null>(null)
  const deleteCount = deleting?.size ?? 0

  const commit = (next: T[]) => {
    setData(next)
    onRowsChange?.(next)
  }

  const filtered = React.useMemo(() => {
    // The screen has already searched and filtered the rows.
    if (view) return data
    const q = query.trim().toLowerCase()
    return data.filter((row) => {
      if (q && searchText && !searchText(row).toLowerCase().includes(q)) {
        return false
      }
      for (const column of columns) {
        const wanted = filters[column.id]
        if (!column.filterValue || !wanted || wanted.size === 0) continue
        if (!wanted.has(column.filterValue(row))) return false
      }
      return true
    })
  }, [data, query, searchText, filters, columns, view])

  const sorted = React.useMemo(() => {
    const column = columns.find((c) => c.id === sort?.column)
    // The screen has already sorted the rows.
    if (view || !sort || !column?.sortValue) return filtered
    const value = column.sortValue
    const dir = sort.direction === "descending" ? -1 : 1
    return [...filtered].sort((a, b) => {
      const x = value(a)
      const y = value(b)
      // Empty values go last in both directions.
      if (x == null) return 1
      if (y == null) return -1
      if (typeof x === "number" && typeof y === "number") return (x - y) * dir
      return String(x).localeCompare(String(y)) * dir
    })
  }, [filtered, sort, columns, view])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pageCount - 1)
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize)
  const first = sorted.length === 0 ? 0 : current * pageSize + 1
  const last = Math.min(sorted.length, (current + 1) * pageSize)

  // Each column's share of the table, in percent. Columns with no width
  // share what is left equally. The table keeps 150px per column in total
  // before it scrolls sideways, so each column's minimum is its share of
  // that.
  const shares = columnShares(shown)
  const columnsMin = shown.length * 150

  // The shown columns, in Pro's shape. Sorting is done above; Pro only
  // draws the header arrow and reports the press.
  const proColumns: ProDataGridColumn<T>[] = shown.map((column) => ({
    id: column.id,
    header: column.header,
    cell: (row: T) => column.cell(row),
    isRowHeader: column.isRowHeader,
    allowsSorting: Boolean(column.sortValue),
    // The column's share as a fraction ("40fr" for "40%"), so the columns
    // split the room left after the checkbox column. Pro applies widths
    // through React Aria's column layout (on below).
    defaultWidth: `${shares.get(column.id) ?? 1}fr` as ProDataGridColumn<T>["width"],
    minWidth: Math.round(((shares.get(column.id) ?? 0) / 100) * columnsMin),
    // Widths are fixed: no drag handle, no extra tab stop.
    allowsResizing: false,
    align: column.align === "end" ? "end" : "start",
    // A sortable header is a 44px target on phones.
    headerClassName: cn(column.sortValue && "max-sm:h-11", column.className),
    cellClassName: cn(
      "truncate",
      column.align === "end" && "tabular-nums",
      column.className,
    ),
  }))

  const selectedRows = data.filter((row) => selection.has(getRowId(row)))
  const count = selectedRows.length

  // A right click on a row (or the menu key, or Shift+F10 on a focused row)
  // opens the shell's menu with the actions of that row. Anywhere else the
  // browser's menu shows: no items, no shell menu.
  const rowMenuItems = (target: HTMLElement): ContextMenuItem[] => {
    // The row under the pointer, or the focused row: Pro's rows carry their
    // id as `data-key`.
    const id = target.closest<HTMLElement>("tbody tr[data-key]")?.dataset.key
    const row = id ? data.find((r) => getRowId(r) === id) : undefined
    if (!id || !row) return []
    const isSelected = selection.has(id)
    // A right click on a row outside the selection acts on that row only.
    const targets = isSelected ? selection : new Set([id])
    // The screen's own actions come first, then Select, Edit and Delete.
    const items: ContextMenuItem[] = rowActions ? [...rowActions(row)] : []
    if (selectable) {
      items.push({
        id: "select",
        label: isSelected ? "Deselect" : "Select",
        icon: isSelected ? <X /> : <Check />,
        onAction: () => {
          const next = new Set(selection)
          if (isSelected) next.delete(id)
          else next.add(id)
          setSelection(next)
        },
      })
    }
    if (crud) {
      items.push(
        {
          id: "edit",
          label: "Edit",
          icon: <Pencil />,
          onAction: () => {
            if (selectable) setSelection(new Set([id]))
            setForm({ row, isNew: false })
          },
        },
        {
          id: "delete",
          label: targets.size > 1 ? "Delete " + targets.size + " " + noun : "Delete",
          icon: <Trash2 />,
          danger: true,
          onAction: () => {
            setDeleting(new Set(targets))
          },
        },
      )
    }
    return items
  }

  return (
    <ContextMenuArea
      label="Row actions"
      getItems={rowMenuItems}
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col gap-3", className)}
    >
      {/* Search on the left, actions on the right, directly above the
          table. */}
      <div className="flex flex-wrap items-center gap-2">
        {searchText || view ? (
          <SearchField
            aria-label={"Search " + noun}
            value={view ? view.search : query}
            onChange={(value) => {
              if (view) view.onSearchChange(value)
              else setQuery(value)
              setPage(0)
            }}
            className="w-full sm:w-[280px]"
          >
            <SearchField.Group className={TOUCH_ROW}>
              <SearchField.SearchIcon />
              <SearchField.Input
                ref={searchInput}
                placeholder={searchPlaceholder}
              />
              <SearchField.ClearButton
                className={cn(TOUCH_HIT, "max-sm:me-3")}
              />
            </SearchField.Group>
          </SearchField>
        ) : null}

        {/* Sort and filter, beside the search box. */}
        {sortColumns.length > 0 ? (
          <Dropdown>
            <Dropdown.Trigger
              aria-label="Sort"
              className={cn(ACTION, "button--outline")}
            >
              <ArrowDownWideNarrow aria-hidden className="size-4 shrink-0" />
              <span className={ACTION_LABEL}>Sort</span>
            </Dropdown.Trigger>
            <Dropdown.Popover placement="bottom start" className="min-w-[200px]">
              <Dropdown.Menu
                aria-label="Sort by"
                onAction={(key) => {
                  // Choosing the current column again flips the direction.
                  const column = String(key)
                  setSort({
                    column,
                    direction:
                      sort?.column === column && sort.direction === "ascending"
                        ? "descending"
                        : "ascending",
                  })
                }}
              >
                {sortColumns.map((column) => (
                  <Dropdown.Item
                    key={column.id}
                    id={column.id}
                    textValue={column.header}
                  >
                    <Label>{column.header}</Label>
                    {sort?.column === column.id ? (
                      sort.direction === "descending" ? (
                        <ArrowDown aria-hidden className="text-muted ms-auto size-4" />
                      ) : (
                        <ArrowUp aria-hidden className="text-muted ms-auto size-4" />
                      )
                    ) : null}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        ) : null}
        {filterColumns.length > 0 ? (
          <Dropdown>
            <Dropdown.Trigger
              aria-label="Filter"
              className={cn(
                ACTION,
                filterCount > 0
                  ? "button--secondary !w-auto !px-2.5"
                  : "button--outline",
              )}
            >
              <Funnel aria-hidden className="size-4 shrink-0" />
              <span className={ACTION_LABEL}>Filter</span>
              {filterCount > 0 ? (
                <span className="ms-1 me-0.5 text-[11.5px] tabular-nums">
                  {filterCount}
                </span>
              ) : null}
            </Dropdown.Trigger>
            <Dropdown.Popover
              placement="bottom start"
              className="max-h-[360px] min-w-[220px] overflow-y-auto"
            >
              <Dropdown.Menu
                aria-label="Filter"
                selectionMode="multiple"
                selectedKeys={Object.entries(filters).flatMap(([id, values]) =>
                  [...values].map((value) => id + "::" + value),
                )}
                onSelectionChange={(keys: Selection) => {
                  if (keys === "all") return
                  const next: Record<string, Set<string>> = {}
                  for (const key of keys) {
                    const [id, ...rest] = String(key).split("::")
                    if (!id) continue
                    ;(next[id] ??= new Set()).add(rest.join("::"))
                  }
                  setFilters(next)
                  setPage(0)
                }}
              >
                {filterColumns.map((column) => (
                  <Dropdown.Section key={column.id}>
                    <Header>{column.header}</Header>
                    {[...new Set(data.map((row) => column.filterValue!(row)))]
                      .sort((a, b) => a.localeCompare(b))
                      .map((value) => (
                        <Dropdown.Item
                          key={column.id + "::" + value}
                          id={column.id + "::" + value}
                          textValue={value}
                        >
                          <Label>{value}</Label>
                          <Dropdown.ItemIndicator />
                        </Dropdown.Item>
                      ))}
                  </Dropdown.Section>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        ) : null}
        {canHide ? (
          <Dropdown>
            <Dropdown.Trigger
              aria-label="Columns"
              className={cn(ACTION, "button--outline")}
            >
              <Columns3 aria-hidden className="size-4 shrink-0" />
              <span className={ACTION_LABEL}>Columns</span>
            </Dropdown.Trigger>
            <Dropdown.Popover placement="bottom start" className="min-w-[200px]">
              <Dropdown.Menu
                aria-label="Columns to show"
                selectionMode="multiple"
                // The column that names the row is always shown.
                disabledKeys={columns
                  .filter((column) => column.isRowHeader)
                  .map((column) => column.id)}
                selectedKeys={shown.map((column) => column.id)}
                onSelectionChange={(keys: Selection) => {
                  if (keys === "all") {
                    setHidden(new Set())
                    return
                  }
                  const on = new Set([...keys].map(String))
                  setHidden(
                    new Set(
                      columns
                        .filter((c) => !c.isRowHeader && !on.has(c.id))
                        .map((c) => c.id),
                    ),
                  )
                }}
              >
                {columns.map((column) => (
                  <Dropdown.Item
                    key={column.id}
                    id={column.id}
                    textValue={column.header}
                  >
                    <Label>{column.header}</Label>
                    <Dropdown.ItemIndicator />
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        ) : null}
        {filterCount > 0 ? (
          <button
            type="button"
            onClick={() => setFilters({})}
            className="text-muted hover:text-foreground text-[12.5px] underline-offset-4 hover:underline max-sm:min-h-11 max-sm:px-2"
          >
            Clear
          </button>
        ) : null}

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {toolbar}
          {crud ? (
            <>
              {/* Delete works on any selection. It opens a dialog first. */}
              <ActionButton
                icon={<Trash2 aria-hidden className="size-4" />}
                label="Delete"
                variant={count > 0 ? "danger-soft" : "outline"}
                disabled={count === 0}
                onClick={() => setDeleting(new Set(selection))}
              />
              {/* Edit needs exactly one row. */}
              <ActionButton
                icon={<Pencil aria-hidden className="size-4" />}
                label="Edit"
                disabled={count !== 1}
                onClick={() => setForm({ row: selectedRows[0]!, isNew: false })}
              />
              <ActionButton
                icon={<Plus aria-hidden className="size-4" />}
                label="New"
                variant="primary"
                onClick={() => setForm({ row: crud.blank(), isNew: true })}
              />
            </>
          ) : null}
        </div>
      </div>

      {filterBar}

      {/* The table core is HeroUI Pro `DataGrid` in its default look. It gets
          the rows already filtered, sorted and paged by the code above, and a
          controlled sort descriptor, so it never sorts them itself (empty
          values stay last). It takes the height that is left and scrolls
          inside itself; with no rows it shrinks to its message, so "Clear
          search" sits right under it. */}
      <ProDataGrid<T>
          aria-label={label}
          data={visible}
          columns={proColumns}
          getRowId={getRowId}
          // Behavior only: the grid fills the height left and its body
          // scrolls inside it under the sticky header.
          className={cn("flex min-h-0 flex-col", sorted.length > 0 && "flex-1")}
          scrollContainerClassName="min-h-0 flex-1 overflow-y-auto"
          stickyHeader
          // Turns on React Aria's column layout so `defaultWidth` and
          // `minWidth` apply. Every column sets `allowsResizing: false`, so
          // none can be dragged.
          allowsColumnResize
          // Always controlled: with no sort chosen yet, a descriptor for no
          // column, so Pro never sorts the rows.
          sortDescriptor={sort ?? NO_SORT}
          onSortChange={setSort}
          {...(onRowAction
            ? {
                onRowAction: (key: string | number) => {
                  if (!enterOnRow.current) return
                  const row = data.find((r) => getRowId(r) === String(key))
                  if (row) onRowAction(row)
                },
              }
            : {})}
          selectionMode={selectable ? "multiple" : "none"}
          showSelectionCheckboxes={selectable}
          // A click anywhere on a row selects it, the same as its checkbox.
          selectionBehavior="toggle"
          selectedKeys={selectable ? selection : undefined}
          onSelectionChange={(keys: Selection) => {
            // The header box. Empty: a press selects every row. With a
            // minus (some rows selected): a press clears the selection.
            if (keys === "all") {
              setSelection(
                selection.size > 0 ? new Set() : new Set(sorted.map(getRowId)),
              )
              return
            }
            setSelection(new Set([...keys].map(String)))
          }}
          // Pro's own empty-state box; only the text is the grid's.
          renderEmptyState={() =>
            data.length === 0 && emptyState != null ? (
              emptyState
            ) : (
              <>No {noun} match.</>
            )
          }
        />

      {/* Outside the table, so the keyboard can reach it: focus inside an
          empty table body is managed by the table, not by Tab. */}
      {sorted.length === 0 && data.length > 0 && query.trim() !== "" ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setPage(0)
              searchInput.current?.focus()
            }}
            className={cn("button button--outline button--sm", TOUCH_ROW)}
          >
            Clear search
          </button>
        </div>
      ) : null}
      {view?.clear && sorted.length === 0 ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              view.clear!.onClear()
              setPage(0)
              searchInput.current?.focus()
            }}
            className={cn("button button--outline button--sm", TOUCH_ROW)}
          >
            {view.clear.label}
          </button>
        </div>
      ) : null}

      <div className="text-muted flex items-center justify-between gap-3 px-1 text-[12px]">
        <span className="tabular-nums">
          {first}
          {"–"}
          {last} of {sorted.length} {noun}
        </span>
        {pageCount > 1 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
              className={cn(
                "button button--ghost button--sm button--icon-only",
                TOUCH_BOX,
              )}
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <span className="tabular-nums">
              {current + 1} / {pageCount}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={current >= pageCount - 1}
              onClick={() => setPage(current + 1)}
              className={cn(
                "button button--ghost button--sm button--icon-only",
                TOUCH_BOX,
              )}
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        ) : null}
      </div>

      {crud ? (
        <Modal.Backdrop
          variant="opaque"
          isOpen={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null)
          }}
        >
            <Modal.Container>
              <Modal.Dialog className={cn(DIALOG, "sm:max-w-[420px]")}>
                <Modal.CloseTrigger className={TOUCH_HIT} />
                <Modal.Header>
                  <Modal.Heading>
                    Delete {deleteCount} {deleteCount === 1 ? crud.singular : noun}?
                  </Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <p className="text-muted text-[14px] leading-6">
                    {deleteCount === 1
                      ? "This " + crud.singular + " will be removed."
                      : "These " + deleteCount + " " + noun + " will be removed."}{" "}
                    You cannot undo this.
                  </p>
                </Modal.Body>
                <Modal.Footer>
                  <button
                    type="button"
                    onClick={() => setDeleting(null)}
                    className={cn("button button--ghost button--md", TOUCH_ROW)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const gone = deleting ?? new Set<string>()
                      commit(data.filter((row) => !gone.has(getRowId(row))))
                      setSelection(
                        new Set([...selection].filter((id) => !gone.has(id))),
                      )
                      setDeleting(null)
                    }}
                    className={cn("button button--danger button--md", TOUCH_ROW)}
                  >
                    Delete
                  </button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
      ) : null}


      {crud && form ? (
        <RowForm
          crud={crud}
          row={form.row}
          isNew={form.isNew}
          onClose={() => setForm(null)}
          onSave={(saved) => {
            const id = getRowId(form.row)
            commit(
              form.isNew
                ? [saved, ...data]
                : data.map((row) => (getRowId(row) === id ? saved : row)),
            )
            setForm(null)
          }}
        />
      ) : null}
    </ContextMenuArea>
  )
}

export { ActionButton, DataGrid }
export type {
  DataGridColumn,
  DataGridCrud,
  DataGridField,
  DataGridProps,
  DataGridSort,
  DataGridView,
}
