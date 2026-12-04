import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

import type { WidgetId } from "../layout/layout"
import { WIDGETS } from "../widgets/registry"

/** Hidden widgets, ready to put back on the dashboard. */
export function WidgetLibrary({
  open,
  onOpenChange,
  hidden,
  onAdd,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hidden: WidgetId[]
  onAdd: (id: WidgetId) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Add widgets</SheetTitle>
          <SheetDescription>
            Added widgets go to the end of the dashboard. Drag them where you
            want them.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
          {hidden.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Every widget is on the dashboard.
            </p>
          ) : (
            hidden.map((id) => {
              const { title, description, icon: Icon } = WIDGETS[id]
              return (
                <div
                  key={id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onAdd(id)}
                    aria-label={`Add ${title}`}
                  >
                    <PlusIcon />
                    Add
                  </Button>
                </div>
              )
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
