import { useQuery } from "@tanstack/react-query"

import {
  getAnalyticsBreakdowns,
  getAnalyticsPrice,
  getAnalyticsSummary,
  getDailyAnalytics,
} from "../api/analytics"
import type { AnalyticsRange } from "../types"

const KEY = ["admin", "analytics"] as const

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: getAnalyticsSummary,
  })
}

export function useDailyAnalytics(days: AnalyticsRange) {
  return useQuery({
    queryKey: [...KEY, "daily", days],
    queryFn: () => getDailyAnalytics(days),
  })
}

/** KYC funnel, active plans and sell statuses (shared by three widgets) */
export function useAnalyticsBreakdowns(days: AnalyticsRange) {
  return useQuery({
    queryKey: [...KEY, "breakdowns", days],
    queryFn: () => getAnalyticsBreakdowns(days),
  })
}

export function useAnalyticsPrice() {
  return useQuery({
    queryKey: [...KEY, "price"],
    queryFn: getAnalyticsPrice,
    // BTC/USD is cached 30 s on the backend
    refetchInterval: 60_000,
  })
}
