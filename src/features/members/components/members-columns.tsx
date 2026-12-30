import { createColumnHelper } from "@tanstack/react-table"

import type {
  DataTableColumns,
  DataTableFeatures,
} from "@/components/data-table"
import { MemberLabel } from "@/components/member-label"
import { MemberName } from "@/components/member-name"
import { StatusBadge } from "@/components/status-badge"
import { formatLkr, formatNumber } from "@/lib/format"

import type { Member } from "../types"

import { CeyPassBadge } from "./ceypass-badge"
import { KycBadge } from "./kyc-badge"

const column = createColumnHelper<DataTableFeatures, Member>()

// Built without an annotation so each cell keeps its own value type
const columns = column.columns([
  column.accessor("name", {
    header: "Member",
    cell: (info) => (
      <div className="flex items-center gap-2">
        <MemberLabel member={info.row.original} />
        {info.row.original.retiredAt && (
          <StatusBadge tone="neutral">Retired</StatusBadge>
        )}
      </div>
    ),
  }),
  column.accessor("email", {
    header: "Contact",
    cell: (info) => (
      // Emails and phones often carry the name: hidden with it
      <div className="flex flex-col">
        <MemberName>{info.getValue() ?? "—"}</MemberName>
        <MemberName className="text-xs text-muted-foreground">
          {info.row.original.phone ?? ""}
        </MemberName>
      </div>
    ),
  }),
  column.accessor("city", {
    header: "City",
    cell: (info) => info.getValue() ?? "—",
  }),
  column.accessor("kycStatus", {
    header: "KYC",
    cell: (info) => <KycBadge status={info.getValue()} />,
    meta: { mobileRole: "aside" },
  }),
  column.accessor("ceypass", {
    header: "CeyPass",
    cell: (info) => <CeyPassBadge status={info.getValue()} />,
  }),
  column.accessor("activePlan", {
    header: "Active plan",
    cell: (info) => info.getValue() ?? "—",
  }),
  column.accessor("totalPaidLkr", {
    header: "Paid",
    cell: (info) => {
      const unsettled = info.row.original.unsettledLkr
      return (
        <div className="flex flex-col items-end">
          <span>{formatLkr(info.getValue())}</span>
          {unsettled > 0 && (
            <span className="text-xs text-amber-700 dark:text-amber-400">
              +{formatLkr(unsettled)} unsettled
            </span>
          )}
        </div>
      )
    },
    meta: { className: "text-right tabular-nums" },
  }),
  column.accessor("satoshis", {
    header: "Sats",
    cell: (info) => formatNumber(info.getValue()),
    meta: { className: "text-right tabular-nums" },
  }),
  column.accessor("joinedAt", {
    header: "Joined",
    cell: (info) =>
      new Date(info.getValue()).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    meta: { className: "whitespace-nowrap" },
  }),
])

export const memberColumns: DataTableColumns<Member> = columns
