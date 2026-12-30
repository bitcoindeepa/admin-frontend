import { StatusBadge, type StatusTone } from "@/components/status-badge"
import type { KycStatus } from "../types"

/** "—" when the status couldn't be read from CeyPass (null) */
export const kycLabel = (status: KycStatus | null | undefined) =>
  status
    ? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ")
    : "—"

const kycTone: Record<KycStatus, StatusTone> = {
  APPROVED: "success",
  IN_PROGRESS: "pending",
  IN_REVIEW: "pending",
  NOT_STARTED: "neutral",
  ABANDONED: "neutral",
  EXPIRED: "neutral",
  KYC_EXPIRED: "neutral",
  DECLINED: "danger",
}

export function KycBadge({ status }: { status: KycStatus | null | undefined }) {
  if (!status) {
    return (
      <StatusBadge tone="neutral" title="Couldn't read from CeyPass">
        {kycLabel(status)}
      </StatusBadge>
    )
  }
  return <StatusBadge tone={kycTone[status]}>{kycLabel(status)}</StatusBadge>
}
