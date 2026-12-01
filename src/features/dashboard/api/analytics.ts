import { apiFetch } from "@/lib/api"
import type { AnalyticsRange, AnalyticsSummary, DailyPoint } from "../types"

export const getAnalyticsSummary = () =>
  apiFetch<AnalyticsSummary>("/admin/analytics/summary")

export const getDailyAnalytics = (days: AnalyticsRange) =>
  apiFetch<DailyPoint[]>(`/admin/analytics/daily?days=${days}`)
