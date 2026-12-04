import type { SellStatus } from "./types"

const label: Record<SellStatus, string> = {
  QUOTED: "Quoted",
  COLLECTING: "Collecting sats",
  SATS_COLLECTED: "Sats collected",
  PAYOUT_PENDING: "Payout pending",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  REFUNDING: "Refunding",
  REFUNDED: "Refunded",
  NEEDS_REVIEW: "Needs review",
}

export const sellStatusLabel = (status: SellStatus) => label[status]
