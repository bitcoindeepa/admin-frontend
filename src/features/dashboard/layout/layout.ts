/** Widths a widget can take, in columns of the 12-column grid. */
export const WIDGET_SPANS = [3, 4, 6, 8, 12] as const
export type WidgetSpan = (typeof WIDGET_SPANS)[number]

export const WIDGET_IDS = [
  "members",
  "subscriptions",
  "collected",
  "bitcoin",
  "fees",
  "unsettled",
  "kyc-approved",
  "needs-attention",
  "collected-chart",
  "new-members",
  "kyc-funnel",
  "system-health",
  "recent-transactions",
  "buyers-vs-price",
  "admin-activity",
] as const
export type WidgetId = (typeof WIDGET_IDS)[number]

/** What's on the dashboard: visible widgets in order, and their widths. */
export interface DashboardLayout {
  order: WidgetId[]
  spans: Partial<Record<WidgetId, WidgetSpan>>
}

export const PRESET_IDS = ["overview", "finance", "operations"] as const
export type PresetId = (typeof PRESET_IDS)[number]

export const PRESETS: Record<
  PresetId,
  { label: string; layout: DashboardLayout }
> = {
  overview: {
    label: "Overview",
    layout: {
      order: [
        "members",
        "collected",
        "bitcoin",
        "subscriptions",
        "needs-attention",
        "collected-chart",
        "buyers-vs-price",
        "recent-transactions",
        "new-members",
      ],
      spans: {
        members: 3,
        collected: 3,
        bitcoin: 3,
        subscriptions: 3,
        "needs-attention": 4,
        "collected-chart": 8,
        "buyers-vs-price": 12,
        "recent-transactions": 8,
        "new-members": 4,
      },
    },
  },
  finance: {
    label: "Finance",
    layout: {
      order: [
        "collected",
        "fees",
        "bitcoin",
        "unsettled",
        "collected-chart",
        "recent-transactions",
        "needs-attention",
      ],
      spans: {
        collected: 3,
        fees: 3,
        bitcoin: 3,
        unsettled: 3,
        "collected-chart": 12,
        "recent-transactions": 8,
        "needs-attention": 4,
      },
    },
  },
  operations: {
    label: "Operations",
    layout: {
      order: [
        "needs-attention",
        "system-health",
        "members",
        "kyc-approved",
        "unsettled",
        "subscriptions",
        "kyc-funnel",
        "new-members",
        "admin-activity",
      ],
      spans: {
        "needs-attention": 8,
        "system-health": 4,
        members: 3,
        "kyc-approved": 3,
        unsettled: 3,
        subscriptions: 3,
        "kyc-funnel": 6,
        "new-members": 6,
        "admin-activity": 12,
      },
    },
  },
}

export const DEFAULT_PRESET: PresetId = "overview"

export const isWidgetId = (value: unknown): value is WidgetId =>
  WIDGET_IDS.includes(value as WidgetId)

const isSpan = (value: unknown): value is WidgetSpan =>
  WIDGET_SPANS.includes(value as WidgetSpan)

export const cloneLayout = (layout: DashboardLayout): DashboardLayout => ({
  order: [...layout.order],
  spans: { ...layout.spans },
})

/**
 * Reads a saved layout, keeping only widgets this build knows: a widget that
 * was removed from the code just disappears, a new one waits in the library.
 */
export function parseLayout(raw: unknown): DashboardLayout | null {
  if (!raw || typeof raw !== "object") return null
  const { order, spans } = raw as { order?: unknown; spans?: unknown }
  if (!Array.isArray(order)) return null
  const ids = [...new Set(order.filter(isWidgetId))]
  const cleanSpans: DashboardLayout["spans"] = {}
  if (spans && typeof spans === "object") {
    for (const [id, span] of Object.entries(spans)) {
      if (isWidgetId(id) && isSpan(span)) cleanSpans[id] = span
    }
  }
  return { order: ids, spans: cleanSpans }
}

export const sameLayout = (a: DashboardLayout, b: DashboardLayout) =>
  a.order.length === b.order.length &&
  a.order.every(
    (id, i) => id === b.order[i] && (a.spans[id] ?? 0) === (b.spans[id] ?? 0)
  )

/** Next wider (+1) or narrower (-1) width, staying in WIDGET_SPANS. */
export function stepSpan(span: WidgetSpan, direction: 1 | -1): WidgetSpan {
  const i = WIDGET_SPANS.indexOf(span) + direction
  return WIDGET_SPANS[Math.max(0, Math.min(WIDGET_SPANS.length - 1, i))]
}
