import {
  CheckIcon,
  LayoutGridIcon,
  PlusIcon,
  RotateCcwIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { useAnalyticsRange } from "../hooks/use-analytics-range"
import type { DashboardLayoutApi } from "../hooks/use-dashboard-layout"
import { PRESETS, PRESET_IDS, type PresetId } from "../layout/layout"
import { ANALYTICS_RANGES, type AnalyticsRange } from "../types"

/** Layout presets and the date range shared by every chart. */
export function DashboardToolbar({
  layout,
  editing,
  onEditingChange,
}: {
  layout: DashboardLayoutApi
  editing: boolean
  onEditingChange: (editing: boolean) => void
}) {
  const [range, setRange] = useAnalyticsRange()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        multiple={false}
        value={layout.activePreset ? [layout.activePreset] : []}
        onValueChange={(value) => {
          const preset = value[0] as PresetId | undefined
          if (preset && PRESET_IDS.includes(preset)) layout.applyPreset(preset)
        }}
        variant="outline"
        size="sm"
        aria-label="Layout"
      >
        {PRESET_IDS.map((id) => (
          <ToggleGroupItem key={id} value={id}>
            {PRESETS[id].label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {!layout.activePreset && (
        <span className="text-xs text-muted-foreground">Custom layout</span>
      )}
      <Separator
        orientation="vertical"
        className="mx-1 h-6 data-vertical:self-auto"
      />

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

      {!editing && (
        <Button size="sm" onClick={() => onEditingChange(true)}>
          <LayoutGridIcon />
          Customize
        </Button>
      )}
    </div>
  )
}

/** Shown above the grid while customizing. */
export function EditBanner({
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
    <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm">
        <span className="font-medium">Customizing.</span>{" "}
        <span className="text-muted-foreground">
          Drag widgets by the handle, or use the arrows. Your layout is saved on
          this browser.
        </span>
      </p>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={onAdd}>
          <PlusIcon />
          Add widget{hiddenCount > 0 ? ` (${hiddenCount})` : ""}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          disabled={!canReset}
        >
          <RotateCcwIcon />
          Reset
        </Button>
        <Button size="sm" onClick={onDone}>
          <CheckIcon />
          Done
        </Button>
      </div>
    </div>
  )
}
