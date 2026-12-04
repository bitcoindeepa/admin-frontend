import { queryOptions } from "@tanstack/react-query"

import { apiFetch } from "@/lib/api"
import type { AdminMe } from "../types"

export const getMe = () => apiFetch<AdminMe>("/admin/me")

export const meQueryOptions = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: getMe,
  staleTime: 60_000,
  retry: false,
})
