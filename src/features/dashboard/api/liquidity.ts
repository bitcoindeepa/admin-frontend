import { apiFetch } from "@/lib/api"
import type { LiquidityOverview } from "../types"

export const getLiquidity = () =>
  apiFetch<LiquidityOverview>("/admin/liquidity")
