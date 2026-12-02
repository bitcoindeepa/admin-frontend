import { useCallback, useMemo, useState } from "react"

import { useSession } from "@/features/auth"

import {
  DEFAULT_PRESET,
  PRESETS,
  PRESET_IDS,
  cloneLayout,
  parseLayout,
  sameLayout,
  stepSpan,
  type DashboardLayout,
  type PresetId,
  type WidgetId,
  type WidgetSpan,
} from "../layout/layout"
import { WIDGETS } from "../widgets/registry"

const STORAGE_PREFIX = "bd-admin:dashboard-layout:v1"

function readSaved(key: string): DashboardLayout | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? parseLayout(JSON.parse(raw)) : null
  } catch {
    // Private mode, quota, bad JSON: fall back to the default layout
    return null
  }
}

function writeSaved(key: string, layout: DashboardLayout | null) {
  try {
    if (layout) window.localStorage.setItem(key, JSON.stringify(layout))
    else window.localStorage.removeItem(key)
  } catch {
    // Not saved; the layout still works for this visit
  }
}

/**
 * The signed-in admin's dashboard layout, saved in this browser per admin.
 * Starts from the Overview preset; any change is saved straight away.
 */
export function useDashboardLayout() {
  const { data: session } = useSession()
  const storageKey = `${STORAGE_PREFIX}:${session?.user.id ?? "anonymous"}`

  const loadFor = (key: string) => ({
    key,
    layout: readSaved(key) ?? cloneLayout(PRESETS[DEFAULT_PRESET].layout),
  })
  const [state, setState] = useState(() => loadFor(storageKey))
  // Another admin signed in on this browser (or the session just loaded): load theirs
  if (state.key !== storageKey) setState(loadFor(storageKey))
  const layout = state.layout

  const setLayout = useCallback(
    (update: (current: DashboardLayout) => DashboardLayout) =>
      setState((current) => {
        const next = update(current.layout)
        if (next === current.layout) return current
        writeSaved(current.key, next)
        return { key: current.key, layout: next }
      }),
    []
  )

  const spanOf = useCallback(
    (id: WidgetId): WidgetSpan => layout.spans[id] ?? WIDGETS[id].defaultSpan,
    [layout.spans]
  )

  /** The preset this layout matches exactly, or null once it's been changed */
  const activePreset = useMemo<PresetId | null>(
    () =>
      PRESET_IDS.find((id) => sameLayout(layout, PRESETS[id].layout)) ?? null,
    [layout]
  )

  const hidden = useMemo(
    () =>
      (Object.keys(WIDGETS) as WidgetId[]).filter(
        (id) => !layout.order.includes(id)
      ),
    [layout.order]
  )

  const actions = useMemo(
    () => ({
      applyPreset: (preset: PresetId) =>
        setLayout(() => cloneLayout(PRESETS[preset].layout)),
      /** Put `id` where `overId` is (drag and drop) */
      moveTo: (id: WidgetId, overId: WidgetId) =>
        setLayout((current) => {
          const order = current.order.filter((w) => w !== id)
          const at = order.indexOf(overId)
          if (at === -1) return current
          // Dropping on a later widget lands after it, an earlier one before it
          const from = current.order.indexOf(id)
          const to = current.order.indexOf(overId)
          order.splice(from < to ? at + 1 : at, 0, id)
          return { ...current, order }
        }),
      /** One place earlier (-1) or later (+1) */
      shift: (id: WidgetId, direction: 1 | -1) =>
        setLayout((current) => {
          const order = [...current.order]
          const i = order.indexOf(id)
          const j = i + direction
          if (i === -1 || j < 0 || j >= order.length) return current
          ;[order[i], order[j]] = [order[j], order[i]]
          return { ...current, order }
        }),
      resize: (id: WidgetId, direction: 1 | -1) =>
        setLayout((current) => ({
          ...current,
          spans: {
            ...current.spans,
            [id]: stepSpan(
              current.spans[id] ?? WIDGETS[id].defaultSpan,
              direction
            ),
          },
        })),
      hide: (id: WidgetId) =>
        setLayout((current) => ({
          ...current,
          order: current.order.filter((w) => w !== id),
        })),
      show: (id: WidgetId) =>
        setLayout((current) =>
          current.order.includes(id)
            ? current
            : { ...current, order: [...current.order, id] }
        ),
    }),
    [setLayout]
  )

  return { layout, spanOf, activePreset, hidden, ...actions }
}

export type DashboardLayoutApi = ReturnType<typeof useDashboardLayout>
