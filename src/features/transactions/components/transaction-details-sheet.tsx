import { ArrowRightIcon } from "lucide-react"
import { Link } from "react-router"

import { DetailRow, DetailSection } from "@/components/detail-list"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatDateTime, formatLkr, formatNumber } from "@/lib/format"
import type { Transaction } from "../types"

import { TransactionStatusBadge } from "./transaction-status-badge"
import { handle, telegramIdOf } from "@/components/member-label"
import { MemberName } from "@/components/member-name"

const lkr = (value: number | null) => (value === null ? "—" : formatLkr(value))

export function TransactionDetailsSheet({
  transaction: tx,
  onClose,
}: {
  transaction: Transaction | null
  onClose: () => void
}) {
  return (
    <Sheet open={tx !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        {tx && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                Payment
                <TransactionStatusBadge status={tx.status} />
              </SheetTitle>
              <SheetDescription className="font-mono break-all">
                {tx.id}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              <DetailSection title="Payment">
                <DetailRow label="Date">
                  {formatDateTime(tx.createdAt)}
                </DetailRow>
                <DetailRow label="Type">
                  {tx.kind === "ONE_TIME" ? (
                    <Badge variant="outline">One-time buy</Badge>
                  ) : (
                    (tx.packageName ?? "Plan charge")
                  )}
                </DetailRow>
                <DetailRow label="Gross">{lkr(tx.grossLkr)}</DetailRow>
                <DetailRow label="Net">{lkr(tx.netLkr)}</DetailRow>
              </DetailSection>
              <DetailSection title="Bitcoin">
                <DetailRow label="Sats">
                  {tx.satoshis === null ? "—" : formatNumber(tx.satoshis)}
                </DetailRow>
                <DetailRow label="Settled">
                  {tx.settled ? (
                    "Yes"
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400">
                      No
                    </span>
                  )}
                </DetailRow>
              </DetailSection>
              <DetailSection title="Member">
                <DetailRow label="Name">
                  <MemberName>{tx.user?.name ?? "—"}</MemberName>
                </DetailRow>
                <DetailRow label="Telegram">
                  <MemberName>{handle(tx.user?.tgUsername)}</MemberName>
                </DetailRow>
                <DetailRow label="App user">
                  <MemberName>{handle(tx.user?.username)}</MemberName>
                </DetailRow>
                <DetailRow label="Telegram ID">
                  {tx.user ? (telegramIdOf(tx.user) ?? "No Telegram") : "—"}
                </DetailRow>
                <DetailRow label="Member ID">{tx.user?.id ?? "—"}</DetailRow>
              </DetailSection>
            </div>
            {tx.user && (
              <SheetFooter className="border-t">
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link
                      to={`/members?q=${encodeURIComponent(tx.user.id)}&member=${encodeURIComponent(tx.user.id)}`}
                    />
                  }
                >
                  View member
                  <ArrowRightIcon />
                </Button>
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
