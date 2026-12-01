import { StatusBadge, type StatusTone } from "@/components/status-badge"
import type { KycStatus } from "@/types/member"

export const kycLabel = (status: KycStatus) =>
  status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ")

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

export function KycBadge({ status }: { status: KycStatus }) {
  return <StatusBadge tone={kycTone[status]}>{kycLabel(status)}</StatusBadge>
}
