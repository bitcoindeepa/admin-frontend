import { StatusBadge, type StatusTone } from "@/components/status-badge"
import type { TransactionStatus } from "@/types/transaction"

const tone: Record<TransactionStatus, StatusTone> = {
  SUCCESS: "success",
  PENDING: "pending",
  CANCELLED: "neutral",
  FAILED: "danger",
  CHARGEBACK: "danger",
}

export function TransactionStatusBadge({
  status,
}: {
  status: TransactionStatus
}) {
  return (
    <StatusBadge tone={tone[status]}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </StatusBadge>
  )
}
