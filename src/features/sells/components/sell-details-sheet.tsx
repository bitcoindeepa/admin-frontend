import { ArrowRightIcon } from "lucide-react"
import { Link } from "react-router"

import { DetailRow, DetailSection } from "@/components/detail-list"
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

import type { Sell } from "../types"
import { SellStatusBadge } from "./sell-status-badge"
import { handle, telegramIdOf } from "@/components/member-label"
import { MemberName } from "@/components/member-name"

export function SellDetailsSheet({
  sell,
  onClose,
}: {
  sell: Sell | null
  onClose: () => void
}) {
  return (
    <Sheet open={sell !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        {sell && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                Sale
                <SellStatusBadge status={sell.status} />
              </SheetTitle>
              <SheetDescription className="font-mono break-all">
                {sell.id}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              {sell.failureReason && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-800 dark:text-red-300">
                  {sell.failureReason}
                </p>
              )}
              <DetailSection title="Sale">
                <DetailRow label="Created">
                  {formatDateTime(sell.createdAt)}
                </DetailRow>
                <DetailRow label="Completed">
                  {sell.completedAt ? formatDateTime(sell.completedAt) : "—"}
                </DetailRow>
                <DetailRow label="Sats">{formatNumber(sell.sats)}</DetailRow>
                <DetailRow label="Rate">
                  {formatLkr(sell.btcLkrRate)} / BTC
                </DetailRow>
                {sell.collectState && (
                  <DetailRow label="Collect request">
                    {sell.collectState.replaceAll("_", " ")}
                  </DetailRow>
                )}
              </DetailSection>
              <DetailSection title="LKR">
                <DetailRow label="Gross">{formatLkr(sell.grossLkr)}</DetailRow>
                <DetailRow label="Fee">− {formatLkr(sell.feeLkr)}</DetailRow>
                <DetailRow label="Bank charge">
                  − {formatLkr(sell.bankChargeLkr)}
                </DetailRow>
                <DetailRow label="Paid out">
                  <span className="font-medium">
                    {formatLkr(sell.amountLkr)}
                  </span>
                </DetailRow>
              </DetailSection>
              <DetailSection title="Payout account">
                <DetailRow label="Bank">{sell.bank?.name ?? "—"}</DetailRow>
                <DetailRow label="Account">
                  {sell.bank ? `••••${sell.bank.accountLast4}` : "—"}
                </DetailRow>
              </DetailSection>
              <DetailSection title="Member">
                <DetailRow label="Name">
                  <MemberName>{sell.user?.name ?? "—"}</MemberName>
                </DetailRow>
                <DetailRow label="Telegram">
                  <MemberName>{handle(sell.user?.tgUsername)}</MemberName>
                </DetailRow>
                <DetailRow label="App user">
                  <MemberName>{handle(sell.user?.username)}</MemberName>
                </DetailRow>
                <DetailRow label="Telegram ID">
                  {sell.user ? (telegramIdOf(sell.user) ?? "No Telegram") : "—"}
                </DetailRow>
                <DetailRow label="Member ID">{sell.user?.id ?? "—"}</DetailRow>
              </DetailSection>
            </div>
            <SheetFooter className="flex-row flex-wrap gap-2 border-t">
              {sell.status === "NEEDS_REVIEW" && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link to="/settlement-reviews" />}
                >
                  Settlement reviews
                  <ArrowRightIcon />
                </Button>
              )}
              {sell.user && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link
                      to={`/members?q=${encodeURIComponent(sell.user.id)}&member=${encodeURIComponent(sell.user.id)}`}
                    />
                  }
                >
                  View member
                  <ArrowRightIcon />
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
