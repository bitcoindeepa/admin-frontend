import { XIcon } from "lucide-react"

import { DataTableSearch } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useSellFilters } from "../hooks/use-sell-filters"
import { sellStatusLabel } from "../status-labels"
import { SELL_STATUSES, type SellStatus } from "../types"

const ALL = "all"
const statusItems: Record<string, string> = {
  [ALL]: "All statuses",
  ...Object.fromEntries(SELL_STATUSES.map((s) => [s, sellStatusLabel(s)])),
}

export function SellsFilters() {
  const [filters, setFilters] = useSellFilters()
  const hasFilters = Boolean(
    filters.status || filters.from || filters.to || filters.q
  )

  return (
    <div className="flex flex-wrap items-end gap-2">
      <DataTableSearch
        value={filters.q}
        onChange={(q) =>
          void setFilters({ q, page: null }, { history: "replace" })
        }
        placeholder="Order ID, member ID, Telegram ID, name or @username"
        label="Search sales"
      />
      <Select
        items={statusItems}
        value={filters.status ?? ALL}
        onValueChange={(value) =>
          void setFilters({
            status: value === ALL ? null : (value as SellStatus),
            page: null,
          })
        }
      >
        <SelectTrigger className="w-44" aria-label="Status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(statusItems).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        From
        <Input
          type="date"
          value={filters.from ?? ""}
          max={filters.to ?? undefined}
          onChange={(e) =>
            void setFilters({ from: e.target.value || null, page: null })
          }
          className="w-40"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        To
        <Input
          type="date"
          value={filters.to ?? ""}
          min={filters.from ?? undefined}
          onChange={(e) =>
            void setFilters({ to: e.target.value || null, page: null })
          }
          className="w-40"
        />
      </label>
      {hasFilters && (
        <Button
          variant="ghost"
          onClick={() =>
            void setFilters({
              status: null,
              from: null,
              to: null,
              q: null,
              page: null,
            })
          }
        >
          <XIcon />
          Clear
        </Button>
      )}
    </div>
  )
}
