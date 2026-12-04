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
  "sold",
  "sell-statuses",
  "recent-sells",
  "btc-price",
  "active-plans",
  "liquidity",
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
      // Rows of 12 columns, each pairing widgets of about the same height
      order: [
        "members",
        "collected",
        "sold",
        "btc-price",
        "liquidity",
        "needs-attention",
        "collected-chart",
        "buyers-vs-price",
        "sell-statuses",
        "recent-sells",
        "new-members",
        "recent-transactions",
      ],
      spans: {
        members: 3,
        collected: 3,
        sold: 3,
        "btc-price": 3,
        liquidity: 12,
        "needs-attention": 4,
        "collected-chart": 8,
        "buyers-vs-price": 12,
        "sell-statuses": 4,
        "recent-sells": 8,
        "new-members": 4,
        "recent-transactions": 8,
      },
    },
  },
  finance: {
    label: "Finance",
    layout: {
      // Rows of 12 columns, each pairing widgets of about the same height
      order: [
        "collected",
        "sold",
        "fees",
        "unsettled",
        "liquidity",
        "collected-chart",
        "sell-statuses",
        "btc-price",
        "active-plans",
        "subscriptions",
        "recent-transactions",
        "recent-sells",
      ],
      spans: {
        collected: 3,
        sold: 3,
        fees: 3,
        unsettled: 3,
        liquidity: 12,
        "collected-chart": 8,
        "sell-statuses": 4,
        "btc-price": 4,
        "active-plans": 4,
        subscriptions: 4,
        "recent-transactions": 12,
        "recent-sells": 12,
      },
    },
  },
  operations: {
    label: "Operations",
    layout: {
      // Rows of 12 columns, each pairing widgets of about the same height
      order: [
        "members",
        "kyc-approved",
        "unsettled",
        "subscriptions",
        "liquidity",
        "needs-attention",
        "sell-statuses",
        "system-health",
        "kyc-funnel",
        "new-members",
        "recent-sells",
        "btc-price",
        "admin-activity",
      ],
      spans: {
        members: 3,
        "kyc-approved": 3,
        unsettled: 3,
        subscriptions: 3,
        liquidity: 12,
        "needs-attention": 6,
        "sell-statuses": 6,
        "system-health": 4,
        "kyc-funnel": 4,
        "new-members": 4,
        "recent-sells": 8,
        "btc-price": 4,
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
