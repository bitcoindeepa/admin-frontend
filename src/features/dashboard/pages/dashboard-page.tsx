import { useState } from "react"
import { useIsFetching, useQueryClient } from "@tanstack/react-query"
import { LayoutDashboardIcon, PlusIcon } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"

import { DashboardGrid } from "../components/dashboard-grid"
import { DashboardToolbar, EditBanner } from "../components/dashboard-toolbar"
import { WidgetLibrary } from "../components/widget-library"
import { useDashboardLayout } from "../hooks/use-dashboard-layout"
import { DEFAULT_PRESET, PRESETS } from "../layout/layout"

export function DashboardPage() {
  const queryClient = useQueryClient()
  const fetching = useIsFetching({ queryKey: ["admin"] }) > 0
  const layout = useDashboardLayout()
  const [editing, setEditing] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboardIcon}
        title="Dashboard"
        description="Members, sales and bitcoin at a glance"
        onRefresh={() =>
          void queryClient.invalidateQueries({ queryKey: ["admin"] })
        }
        refreshing={fetching}
      />

      <DashboardToolbar
        layout={layout}
        editing={editing}
        onEditingChange={setEditing}
      />

      {editing && (
        <EditBanner
          hiddenCount={layout.hidden.length}
          canReset={layout.activePreset !== DEFAULT_PRESET}
          onAdd={() => setLibraryOpen(true)}
          onReset={() => layout.applyPreset(DEFAULT_PRESET)}
          onDone={() => {
            setEditing(false)
            setLibraryOpen(false)
          }}
        />
      )}

      {layout.layout.order.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Your dashboard is empty.
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditing(true)
                setLibraryOpen(true)
              }}
            >
              <PlusIcon />
              Add widgets
            </Button>
            <Button
              size="sm"
              onClick={() => layout.applyPreset(DEFAULT_PRESET)}
            >
              Use {PRESETS[DEFAULT_PRESET].label}
            </Button>
          </div>
        </div>
      ) : (
        <DashboardGrid layout={layout} editing={editing} />
      )}

      <WidgetLibrary
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        hidden={layout.hidden}
        onAdd={(id) => layout.show(id)}
      />
    </div>
  )
}
