import { useCallback, useMemo, useState } from "react"

import { usePermissions, useSession } from "@/features/auth"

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

const isPresetId = (value: unknown): value is PresetId =>
  PRESET_IDS.includes(value as PresetId)

/** The preset a layout is exactly, if any */
const presetOf = (layout: DashboardLayout) =>
  PRESET_IDS.find((id) => sameLayout(layout, PRESETS[id].layout)) ?? null

function readSaved(key: string): DashboardLayout | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const saved: unknown = JSON.parse(raw)
    // A preset is saved by name, so it picks up widgets added to it later
    if (
      saved &&
      typeof saved === "object" &&
      isPresetId((saved as { preset?: unknown }).preset)
    ) {
      return cloneLayout(PRESETS[(saved as { preset: PresetId }).preset].layout)
    }
    return parseLayout(saved)
  } catch {
    // Private mode, quota, bad JSON: fall back to the default layout
    return null
  }
}

function writeSaved(key: string, layout: DashboardLayout | null) {
  try {
    if (layout) {
      const preset = presetOf(layout)
      window.localStorage.setItem(
        key,
        JSON.stringify(preset ? { preset } : layout)
      )
    } else window.localStorage.removeItem(key)
  } catch {
    // Not saved; the layout still works for this visit
  }
}

/**
 * The signed-in admin's dashboard layout, saved in this browser per admin.
 * Starts from the Overview preset; any change is saved straight away. A
 * layout that is exactly a preset is saved as the preset's name, so it keeps
 * following that preset when widgets are added to it.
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
    () => presetOf(layout),
    [layout]
  )

  // Widgets whose data this admin's role can't read are left out of both the
  // dashboard and the library; the saved layout keeps them for when it can
  const { can } = usePermissions()
  const allowed = (id: WidgetId) => {
    const feature = WIDGETS[id].feature
    return !feature || can(feature)
  }
  const order = layout.order.filter(allowed)
  const orderKey = order.join()

  const hidden = (Object.keys(WIDGETS) as WidgetId[]).filter(
    (id) => allowed(id) && !layout.order.includes(id)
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
      /** Swap with the next shown widget before (-1) or after (+1) it */
      shift: (id: WidgetId, direction: 1 | -1) =>
        setLayout((current) => {
          const shown = orderKey.split(",") as WidgetId[]
          const k = shown.indexOf(id) + direction
          if (shown.indexOf(id) === -1 || k < 0 || k >= shown.length) {
            return current
          }
          const next = [...current.order]
          const i = next.indexOf(id)
          const j = next.indexOf(shown[k])
          if (i === -1 || j === -1) return current
          ;[next[i], next[j]] = [next[j], next[i]]
          return { ...current, order: next }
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
    [setLayout, orderKey]
  )

  /** `order`: the widgets shown, in order (the role may hide some of the layout's) */
  return { layout, order, spanOf, activePreset, hidden, ...actions }
}

export type DashboardLayoutApi = ReturnType<typeof useDashboardLayout>
