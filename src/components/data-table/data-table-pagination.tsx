import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatNumber } from "@/lib/format"

import type { RowData } from "@tanstack/react-table"

import type { DataTableInstance } from "./use-data-table"

export const PAGE_SIZES = [10, 20, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

const sizeItems = Object.fromEntries(
  PAGE_SIZES.map((size) => [String(size), `${size} / page`])
)

export function DataTablePagination<TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>
}) {
  const { pageIndex, pageSize } = table.state.pagination
  const total = table.getRowCount()
  const first = total === 0 ? 0 : pageIndex * pageSize + 1
  const last = Math.min((pageIndex + 1) * pageSize, total)

  const pageCount = Math.max(1, table.getPageCount())

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <span className="text-sm text-muted-foreground">
          {total === 0 ? (
            "No results"
          ) : (
            <>
              Showing{" "}
              <span className="font-medium text-foreground">
                {formatNumber(first)}
              </span>{" "}
              to{" "}
              <span className="font-medium text-foreground">
                {formatNumber(last)}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {formatNumber(total)}
              </span>
            </>
          )}
        </span>
        <Select
          items={sizeItems}
          value={String(pageSize)}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger className="h-9 w-30" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} / page
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-start">
        <Button
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.setPageIndex(0)}
        >
          First
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeftIcon />
          Previous
        </Button>
        <div className="flex items-center gap-1 rounded-md border px-3 py-1.5 tabular-nums">
          <span className="text-sm font-medium">
            {formatNumber(pageIndex + 1)}
          </span>
          <span className="text-sm text-muted-foreground">
            / {formatNumber(pageCount)}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
          <ChevronRightIcon />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex"
          disabled={!table.getCanNextPage()}
          onClick={() => table.setPageIndex(pageCount - 1)}
        >
          Last
        </Button>
      </div>
    </div>
  )
}
