import { ArrowRightIcon } from "lucide-react"
import { Link } from "react-router"

import { DetailRow, DetailSection } from "@/components/detail-list"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  formatBtc,
  formatDateTime,
  formatLkr,
  formatNumber,
} from "@/lib/format"
import type { Member } from "../types"

import { CeyPassBadge, ceypassHelp } from "./ceypass-badge"
import { KycBadge } from "./kyc-badge"
import { MemberProfitSection } from "./member-profit"
import { MemberWalletsAndBanks } from "./member-wallets-banks"
import { handle, telegramIdOf } from "@/components/member-label"
import { MemberName } from "@/components/member-name"

export function MemberDetailsSheet({
  member,
  onClose,
}: {
  member: Member | null
  onClose: () => void
}) {
  return (
    <Sheet open={member !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        {member && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <MemberName>{member.name || "Unnamed member"}</MemberName>
                <KycBadge status={member.kycStatus} />
                {member.retiredAt && (
                  <StatusBadge tone="neutral">Retired</StatusBadge>
                )}
              </SheetTitle>
              <SheetDescription>Member ID {member.id}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              {member.retiredAt && (
                <DetailSection title="Retired">
                  <DetailRow label="Merged into">
                    {member.retiredInto ? (
                      <Link
                        to={`/members?q=${encodeURIComponent(member.retiredInto)}&member=${encodeURIComponent(member.retiredInto)}`}
                        className="underline underline-offset-4"
                      >
                        {member.retiredInto}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </DetailRow>
                  <DetailRow label="Retired">
                    {formatDateTime(member.retiredAt)}
                  </DetailRow>
                </DetailSection>
              )}
              {member.ceypass && (
                <DetailSection title="CeyPass">
                  <DetailRow label="Status">
                    <CeyPassBadge status={member.ceypass} />
                    <span className="block text-xs font-normal text-muted-foreground">
                      {ceypassHelp[member.ceypass]}
                    </span>
                  </DetailRow>
                </DetailSection>
              )}
              <DetailSection title="Contact">
                <DetailRow label="Telegram">
                  <MemberName>{handle(member?.tgUsername)}</MemberName>
                </DetailRow>
                <DetailRow label="Telegram ID">
                  {telegramIdOf(member) ?? "No Telegram"}
                </DetailRow>
                <DetailRow label="App user">
                  <MemberName>{handle(member?.username)}</MemberName>
                </DetailRow>
                <DetailRow label="Email">
                  <MemberName>{member.email ?? "—"}</MemberName>
                </DetailRow>
                <DetailRow label="Phone">
                  <MemberName>{member.phone ?? "—"}</MemberName>
                </DetailRow>
                <DetailRow label="City">{member.city ?? "—"}</DetailRow>
                <DetailRow label="Country">{member.country ?? "—"}</DetailRow>
                <DetailRow label="Joined">
                  {formatDateTime(member.joinedAt)}
                </DetailRow>
              </DetailSection>
              <DetailSection title="Purchases">
                <DetailRow label="Active plan">
                  {member.activePlan ?? "—"}
                </DetailRow>
                <DetailRow label="Paid (settled)">
                  {formatLkr(member.totalPaidLkr)}
                </DetailRow>
                {member.unsettledLkr > 0 && (
                  <DetailRow label="Unsettled">
                    <span className="text-amber-700 dark:text-amber-400">
                      {formatLkr(member.unsettledLkr)}
                    </span>
                  </DetailRow>
                )}
                <DetailRow label="Bitcoin">
                  {formatBtc(member.satoshis)}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {formatNumber(member.satoshis)} sats
                  </span>
                </DetailRow>
              </DetailSection>
              <MemberProfitSection member={member} />
              <MemberWalletsAndBanks memberId={member.id} />
            </div>
            <SheetFooter className="border-t">
              <Button
                variant="outline"
                nativeButton={false}
                render={
                  <Link
                    to={`/transactions?q=${encodeURIComponent(member.id)}`}
                  />
                }
              >
                View transactions
                <ArrowRightIcon />
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
