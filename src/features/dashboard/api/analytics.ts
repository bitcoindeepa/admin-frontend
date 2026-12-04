import { apiFetch } from "@/lib/api"
import type {
  AnalyticsBreakdowns,
  AnalyticsPrice,
  AnalyticsRange,
  AnalyticsSummary,
  DailyPoint,
} from "../types"

export const getAnalyticsSummary = () =>
  apiFetch<AnalyticsSummary>("/admin/analytics/summary")

export const getDailyAnalytics = (days: AnalyticsRange) =>
  apiFetch<DailyPoint[]>(`/admin/analytics/daily?days=${days}`)

export const getAnalyticsBreakdowns = (days: AnalyticsRange) =>
  apiFetch<AnalyticsBreakdowns>(`/admin/analytics/breakdowns?days=${days}`)

export const getAnalyticsPrice = () =>
  apiFetch<AnalyticsPrice>("/admin/analytics/price")
