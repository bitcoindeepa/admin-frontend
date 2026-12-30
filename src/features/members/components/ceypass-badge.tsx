import { StatusBadge, type StatusTone } from "@/components/status-badge"

import type { CeyPassStatus } from "../types"

export const ceypassLabel: Record<CeyPassStatus, string> = {
  connected: "Connected",
  not_connected: "Not connected",
  needs_reconnect: "Needs reconnect",
  on_hold: "On hold",
}

/** What it means for the member: shown in the details sheet */
export const ceypassHelp: Record<CeyPassStatus, string> = {
  connected: "Signed in with CeyPass and sharing their details.",
  not_connected:
    "Hasn't connected CeyPass yet: they're asked to before buying or selling.",
  needs_reconnect:
    "Stopped sharing with Bitcoin Deepa, or deleted their CeyPass account. Blocked until they connect again.",
  on_hold: "CeyPass put their account on hold. Blocked until CeyPass lifts it.",
}

const tone: Record<CeyPassStatus, StatusTone> = {
  connected: "success",
  not_connected: "neutral",
  needs_reconnect: "pending",
  on_hold: "danger",
}

export function CeyPassBadge({
  status,
}: {
  status: CeyPassStatus | undefined
}) {
  if (!status) return <span className="text-muted-foreground">—</span>
  return <StatusBadge tone={tone[status]}>{ceypassLabel[status]}</StatusBadge>
}
