import { apiFetch } from "@/lib/api-utils"
import type {
  AnalyticsRange,
  AnalyticsSummary,
  DailyPoint,
} from "@/types/analytics"

export const getAnalyticsSummary = () =>
  apiFetch<AnalyticsSummary>("/admin/analytics/summary")

export const getDailyAnalytics = (days: AnalyticsRange) =>
  apiFetch<DailyPoint[]>(`/admin/analytics/daily?days=${days}`)
