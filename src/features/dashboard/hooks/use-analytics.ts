import { useQuery } from "@tanstack/react-query"

import { getAnalyticsSummary, getDailyAnalytics } from "../api/analytics"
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
