import { StatusBadge, type StatusTone } from "@/components/status-badge"

import { sellStatusLabel } from "../status-labels"
import type { SellStatus } from "../types"

const tone: Record<SellStatus, StatusTone> = {
  QUOTED: "neutral",
  COLLECTING: "pending",
  SATS_COLLECTED: "pending",
  PAYOUT_PENDING: "pending",
  COMPLETED: "success",
  EXPIRED: "neutral",
  REFUNDING: "pending",
  REFUNDED: "neutral",
  NEEDS_REVIEW: "danger",
}

export function SellStatusBadge({ status }: { status: SellStatus }) {
  return (
    <StatusBadge tone={tone[status]}>{sellStatusLabel(status)}</StatusBadge>
  )
}
