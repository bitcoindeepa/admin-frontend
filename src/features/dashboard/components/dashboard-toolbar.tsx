import {
  CheckIcon,
  ChevronDownIcon,
  LayoutGridIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { useAnalyticsRange } from "../hooks/use-analytics-range"
import type { DashboardLayoutApi } from "../hooks/use-dashboard-layout"
import { PRESETS, PRESET_IDS, type PresetId } from "../layout/layout"
import { ANALYTICS_RANGES, type AnalyticsRange } from "../types"

/**
 * Right of the page title: the date range every chart uses, the layout menu
 * (presets and Customize) and Refresh. One row, also on phones.
 */
export function DashboardActions({
  layout,
  editing,
  onCustomize,
  onRefresh,
  refreshing,
}: {
  layout: DashboardLayoutApi
  editing: boolean
  onCustomize: () => void
  onRefresh: () => void
  refreshing: boolean
}) {
  const [range, setRange] = useAnalyticsRange()
  const current = layout.activePreset
    ? PRESETS[layout.activePreset].label
    : "Custom"

  return (
    <div className="flex items-center gap-2">
      <ToggleGroup
        multiple={false}
        value={[String(range)]}
        onValueChange={(value) => {
          const days = Number(value[0])
          if (ANALYTICS_RANGES.includes(days as AnalyticsRange)) {
            void setRange(days as AnalyticsRange)
          }
        }}
        variant="outline"
        size="sm"
        aria-label="Chart range"
      >
        {ANALYTICS_RANGES.map((days) => (
          <ToggleGroupItem key={days} value={String(days)}>
            {days}d
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" size="sm" aria-label="Layout" />}
        >
          <LayoutGridIcon />
          <span className="max-sm:sr-only">{current}</span>
          <ChevronDownIcon className="opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Layout</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={layout.activePreset ?? ""}
              onValueChange={(value: PresetId) => {
                if (PRESET_IDS.includes(value)) layout.applyPreset(value)
              }}
            >
              {PRESET_IDS.map((id) => (
                <DropdownMenuRadioItem key={id} value={id} closeOnClick>
                  {PRESETS[id].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onCustomize} disabled={editing}>
            <PencilIcon />
            Customize…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        variant="outline"
        size="icon-sm"
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh"
      >
        <RefreshCwIcon className={cn(refreshing && "animate-spin")} />
      </Button>
    </div>
  )
}

/**
 * Floats at the bottom while customizing, so Done is always in reach
 * however far down the dashboard you've scrolled.
 */
export function EditBar({
  hiddenCount,
  canReset,
  onAdd,
  onReset,
  onDone,
}: {
  hiddenCount: number
  canReset: boolean
  onAdd: () => void
  onReset: () => void
  onDone: () => void
}) {
  return (
    <div
      role="toolbar"
      aria-label="Customize dashboard"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-xl items-center gap-2 rounded-xl border bg-popover/95 p-2 pl-4 shadow-lg backdrop-blur md:bottom-6"
    >
      <p className="min-w-0 flex-1 truncate text-sm">
        <span className="font-medium">Customizing</span>
        <span className="text-muted-foreground max-sm:hidden">
          {" "}
          · saved on this browser
        </span>
      </p>
      <Button variant="ghost" size="sm" onClick={onAdd}>
        <PlusIcon />
        <span className="max-sm:sr-only">Add</span>
        {hiddenCount > 0 && (
          <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
            {hiddenCount}
          </span>
        )}
      </Button>
      <Button variant="ghost" size="sm" onClick={onReset} disabled={!canReset}>
        <RotateCcwIcon />
        <span className="max-sm:sr-only">Reset</span>
      </Button>
      <Button size="sm" onClick={onDone}>
        <CheckIcon />
        Done
      </Button>
    </div>
  )
}
