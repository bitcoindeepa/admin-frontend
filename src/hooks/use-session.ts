import { queryOptions, useQuery } from "@tanstack/react-query"

import { getSession } from "@/lib/api/auth"

export const sessionQueryOptions = queryOptions({
  queryKey: ["auth", "session"],
  queryFn: getSession,
  staleTime: 5 * 60_000,
  // Route loaders wait on this; don't stall navigation retrying an unreachable API
  retry: false,
})

export function useSession() {
  return useQuery(sessionQueryOptions)
}
