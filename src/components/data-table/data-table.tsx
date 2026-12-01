import {
  FlexRender,
  type CellData,
  type RowData,
  type TableFeatures,
} from "@tanstack/react-table"
import { InboxIcon } from "lucide-react"

import {
  DesktopTable,
  MobileCard,
  MobileCardBody,
  MobileCardEmpty,
  MobileCardHeader,
  MobileCardList,
  MobileCardRow,
} from "@/components/ui/mobile-card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import type { DataTableInstance } from "./use-data-table"

/* eslint-disable @typescript-eslint/no-unused-vars -- generics must match TanStack's declaration */
declare module "@tanstack/react-table" {
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    /** Extra classes for this column's header and cells, e.g. "text-right" */
    className?: string
    /** Label on phone cards (defaults to the string header) */
    mobileLabel?: string
    /**
     * Place on phone cards. Defaults: first column is the title, "actions"
     * goes top-right, the rest are label/value rows.
     */
    mobileRole?: "title" | "subtitle" | "aside" | "row" | "hidden"
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */

/** Clicks on these columns don't open the row (they have their own buttons). */
const NO_ROW_CLICK = new Set(["actions"])

export function DataTable<TData extends RowData>({
  table,
  emptyMessage = "No results",
  emptyHint = "Try adjusting your search or filters",
  dimmed = false,
  onRowClick,
}: {
  table: DataTableInstance<TData>
  emptyMessage?: React.ReactNode
  emptyHint?: React.ReactNode
  /** Fade the rows, e.g. while the next page loads */
  dimmed?: boolean
  /** Open the row, e.g. in a details sheet */
  onRowClick?: (row: TData) => void
}) {
  const rows = table.getRowModel().rows
  const columnCount = table.getAllLeafColumns().length

  return (
    <div className={cn(dimmed && "opacity-60 transition-opacity")}>
      <DesktopTable className="overflow-hidden rounded-lg border-2">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-muted/50 hover:bg-muted/50"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      "font-semibold",
                      header.column.columnDef.meta?.className
                    )}
                  >
                    {header.isPlaceholder ? null : (
                      <FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columnCount} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <InboxIcon className="size-10 text-muted-foreground/50" />
                    <div className="text-muted-foreground">{emptyMessage}</div>
                    {emptyHint && (
                      <p className="text-sm text-muted-foreground/70">
                        {emptyHint}
                      </p>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    "transition-colors hover:bg-muted/50",
                    onRowClick &&
                      "focus-visible:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2"
                  )}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-haspopup={onRowClick ? "dialog" : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          // Only the row itself: keep Enter/Space on buttons inside it
                          if (e.target !== e.currentTarget) return
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            onRowClick(row.original)
                          }
                        }
                      : undefined
                  }
                >
                  {row.getAllCells().map((cell) => {
                    const clickable =
                      onRowClick && !NO_ROW_CLICK.has(cell.column.id)
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          clickable && "cursor-pointer",
                          cell.column.columnDef.meta?.className
                        )}
                        onClick={
                          clickable ? () => onRowClick(row.original) : undefined
                        }
                      >
                        <FlexRender cell={cell} />
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DesktopTable>

      <MobileCardList>
        {rows.length === 0 ? (
          <MobileCardEmpty className="flex flex-col items-center gap-2">
            <InboxIcon className="size-10 text-muted-foreground/50" />
            {emptyMessage}
            {emptyHint && (
              <p className="text-muted-foreground/70">{emptyHint}</p>
            )}
          </MobileCardEmpty>
        ) : (
          rows.map((row) => {
            const cells = row
              .getAllCells()
              .filter((c) => c.column.columnDef.meta?.mobileRole !== "hidden")
            const roleOf = (c: (typeof cells)[number]) =>
              c.column.columnDef.meta?.mobileRole ??
              (c.column.id === "actions" ? "aside" : "row")
            const title =
              cells.find((c) => roleOf(c) === "title") ??
              cells.find((c) => roleOf(c) === "row")
            const subtitle = cells.find((c) => roleOf(c) === "subtitle")
            const asides = cells.filter((c) => roleOf(c) === "aside")
            const body = cells.filter((c) => c !== title && roleOf(c) === "row")
            return (
              <MobileCard
                key={row.id}
                onClick={
                  onRowClick ? () => onRowClick(row.original) : undefined
                }
              >
                <MobileCardHeader
                  title={title ? <FlexRender cell={title} /> : null}
                  subtitle={
                    subtitle ? <FlexRender cell={subtitle} /> : undefined
                  }
                  aside={
                    asides.length > 0 ? (
                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        {asides.map((c) => (
                          <FlexRender key={c.id} cell={c} />
                        ))}
                      </div>
                    ) : undefined
                  }
                />
                {body.length > 0 && (
                  <MobileCardBody>
                    {body.map((c) => {
                      const def = c.column.columnDef
                      const label =
                        def.meta?.mobileLabel ??
                        (typeof def.header === "string"
                          ? def.header
                          : c.column.id)
                      return (
                        <MobileCardRow key={c.id} label={label}>
                          <FlexRender cell={c} />
                        </MobileCardRow>
                      )
                    })}
                  </MobileCardBody>
                )}
              </MobileCard>
            )
          })
        )}
      </MobileCardList>
    </div>
  )
}
