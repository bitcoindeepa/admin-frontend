import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import type { DashboardLayoutApi } from "../hooks/use-dashboard-layout"
import {
  WIDGET_SPANS,
  isWidgetId,
  type WidgetId,
  type WidgetSpan,
} from "../layout/layout"
import { WIDGETS } from "../widgets/registry"
import { WidgetCard } from "./widget-card"

/**
 * Width per span. One column on phones, 6 on tablets (anything narrower than
 * a third goes to half), 12 from xl. Written out so Tailwind keeps the classes.
 */
const spanClass: Record<WidgetSpan, string> = {
  3: "md:col-span-3 xl:col-span-3",
  4: "md:col-span-3 xl:col-span-4",
  6: "md:col-span-6 xl:col-span-6",
  8: "md:col-span-6 xl:col-span-8",
  12: "md:col-span-6 xl:col-span-12",
}

function SortableWidget({
  id,
  span,
  index,
  count,
  editing,
  layout,
  resetKey,
}: {
  id: WidgetId
  span: WidgetSpan
  index: number
  count: number
  editing: boolean
  layout: DashboardLayoutApi
  resetKey: number
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !editing })

  return (
    <div
      ref={setNodeRef}
      style={{
        // Translate only: scaling would squash widgets of different widths
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={cn(
        "min-w-0",
        spanClass[span],
        isDragging &&
          "relative z-10 rounded-xl opacity-90 shadow-xl ring-2 ring-primary/30"
      )}
    >
      <WidgetCard
        widget={WIDGETS[id]}
        resetKey={resetKey}
        dragHandle={
          editing && (
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Move ${WIDGETS[id].title}: drag, or press space then use the arrow keys`}
              className="flex h-8 cursor-grab touch-none items-center gap-1.5 rounded-md px-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
            >
              <GripVerticalIcon className="size-4" />
              Drag
            </button>
          )
        }
        edit={
          editing
            ? {
                onMoveEarlier:
                  index > 0 ? () => layout.shift(id, -1) : undefined,
                onMoveLater:
                  index < count - 1 ? () => layout.shift(id, 1) : undefined,
                onNarrower:
                  span > WIDGET_SPANS[0]
                    ? () => layout.resize(id, -1)
                    : undefined,
                onWider:
                  span < WIDGET_SPANS[WIDGET_SPANS.length - 1]
                    ? () => layout.resize(id, 1)
                    : undefined,
                onHide: () => layout.hide(id),
              }
            : undefined
        }
      />
    </div>
  )
}

/** The widgets in a 12-column grid; sortable by drag or keyboard while editing. */
export function DashboardGrid({
  layout,
  editing,
  resetKey,
}: {
  layout: DashboardLayoutApi
  editing: boolean
  /** Bumped by Refresh, so failed widgets try again */
  resetKey: number
}) {
  const sensors = useSensors(
    // A few pixels before a drag starts, so clicks on the handle still work
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    if (isWidgetId(active.id) && isWidgetId(over.id)) {
      layout.moveTo(active.id, over.id)
    }
  }

  const { order } = layout.layout
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Press space to pick up the widget, use the arrow keys to move it, space again to drop it, or escape to cancel.",
        },
      }}
    >
      <SortableContext items={order} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 xl:grid-cols-12">
          {order.map((id, index) => (
            <SortableWidget
              key={id}
              id={id}
              span={layout.spanOf(id)}
              index={index}
              count={order.length}
              editing={editing}
              layout={layout}
              resetKey={resetKey}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
