import { useQuery } from "@tanstack/react-query"

import { getLivePrice } from "../api/members"

/**
 * Live BTC/LKR for profit. Same endpoint and cache key as the dashboard's
 * price, so the two share one request.
 */
export function useLivePrice(enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "analytics", "price"],
    queryFn: getLivePrice,
    enabled,
    // BTC/USD is cached 30 s on the backend
    refetchInterval: 60_000,
  })
}
