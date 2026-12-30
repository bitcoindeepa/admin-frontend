import { useQuery } from "@tanstack/react-query"

import { getLiquidity } from "../api/liquidity"

export function useLiquidity() {
  return useQuery({
    queryKey: ["admin", "liquidity"],
    queryFn: getLiquidity,
    refetchInterval: 60_000,
  })
}
