import { Link } from "react-router"

import { Skeleton } from "@/components/ui/skeleton"
import { kycLabel, useKycBreakdown, type KycStatus } from "@/features/members"
import { formatNumber } from "@/lib/format"

const barClass: Record<KycStatus, string> = {
  APPROVED: "bg-green-600 dark:bg-green-500",
  IN_REVIEW: "bg-sky-600 dark:bg-sky-500",
  IN_PROGRESS: "bg-amber-500",
  NOT_STARTED: "bg-muted-foreground/40",
  DECLINED: "bg-red-600 dark:bg-red-500",
  KYC_EXPIRED: "bg-muted-foreground/60",
  EXPIRED: "bg-muted-foreground/60",
  ABANDONED: "bg-muted-foreground/60",
}

/** Members per KYC status; each row opens the Members list filtered to it. */
export function KycFunnelWidget() {
  const { data, isPending, error } = useKycBreakdown()

  if (error) return <p className="text-sm text-destructive">{error.message}</p>
  if (isPending || !data) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    )
  }

  const rows = data.filter((row) => row.count > 0)
  const max = Math.max(1, ...rows.map((row) => row.count))
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.status}>
          <Link
            to={`/members?kyc=${row.status}`}
            className="-m-1 block rounded-md p-1 hover:bg-muted/50"
          >
            <span className="mb-1 flex justify-between text-sm">
              <span>{kycLabel(row.status)}</span>
              <span className="font-medium tabular-nums">
                {formatNumber(row.count)}
              </span>
            </span>
            <span className="block h-1.5 rounded-full bg-muted">
              <span
                className={`block h-1.5 rounded-full ${barClass[row.status]}`}
                style={{ width: `${Math.max(2, (row.count / max) * 100)}%` }}
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
