import { useState } from "react"
import { CheckCircle2Icon, XCircleIcon } from "lucide-react"

import { DetailRow, DetailSection } from "@/components/detail-list"
import { usePermissions } from "@/features/auth"
import { KycBadge } from "@/features/members"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { telegramIdOf } from "@/components/member-label"
import { formatDateTime } from "@/lib/format"
import type { BankReview, BankReviewStatus } from "../types"

import { ApproveBankDialog } from "./approve-dialog"
import { MatchBadge } from "./match-badge"
import { RejectBankDialog } from "./reject-dialog"
import { StatementViewer } from "./statement-viewer"

export const bankStatus: Record<
  BankReviewStatus,
  { label: string; tone: StatusTone }
> = {
  PENDING_REVIEW: { label: "In review", tone: "pending" },
  VERIFIED: { label: "Verified", tone: "success" },
  REJECTED: { label: "Rejected", tone: "danger" },
}

/**
 * Check the statement against the member's verified (ID) name and the account
 * details, then approve (registers the account with CeyPay, after a confirm)
 * or reject with a reason.
 */
export function BankReviewDetailsSheet({
  review,
  onClose,
}: {
  review: BankReview | null
  onClose: () => void
}) {
  const [approving, setApproving] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const kycApproved = review?.kycStatus === "APPROVED"
  const canDecide = usePermissions().can("bank_review", "write")

  return (
    <Sheet open={review !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-3xl">
        {review && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                Bank account review
                <StatusBadge tone={bankStatus[review.status].tone}>
                  {bankStatus[review.status].label}
                </StatusBadge>
              </SheetTitle>
              <SheetDescription>
                Check the statement shows this account number and the
                member&apos;s verified name (from their ID, not Telegram).
              </SheetDescription>
            </SheetHeader>

            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-4 md:grid-cols-[minmax(0,1fr)_16rem]">
              <StatementViewer id={review.id} />

              <div className="flex flex-col gap-4">
                <DetailSection title="Identity">
                  <DetailRow label="Verified name">
                    {review.verifiedName ?? (
                      <span className="text-destructive">Not available</span>
                    )}
                  </DetailRow>
                  <DetailRow label="Account name">
                    {review.accountName}
                  </DetailRow>
                  <DetailRow label="Name match">
                    <MatchBadge score={review.nameMatchScore} />
                  </DetailRow>
                  <DetailRow label="KYC">
                    <KycBadge status={review.kycStatus} />
                  </DetailRow>
                </DetailSection>
                <DetailSection title="Telegram">
                  <DetailRow label="Name">{review.memberName || "—"}</DetailRow>
                  <DetailRow label="ID">
                    {telegramIdOf({
                      id: review.userId,
                      telegramId: review.telegramId,
                    }) ?? "No Telegram"}
                  </DetailRow>
                </DetailSection>
                <DetailSection title="Member">
                  <DetailRow label="Member ID">{review.userId}</DetailRow>
                </DetailSection>
                <DetailSection title="Account">
                  <DetailRow label="Bank">{review.bankName}</DetailRow>
                  <DetailRow label="Number">
                    <span className="font-mono">{review.accountNumber}</span>
                  </DetailRow>
                  <DetailRow label="Submitted">
                    {formatDateTime(review.createdAt)}
                  </DetailRow>
                  {review.reviewedAt && (
                    <DetailRow label="Reviewed">
                      {formatDateTime(review.reviewedAt)}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {review.reviewedBy?.replace(/^admin:/, "")}
                      </span>
                    </DetailRow>
                  )}
                </DetailSection>
                {review.rejectionReason && (
                  <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {review.rejectionReason}
                  </p>
                )}
                {review.status === "PENDING_REVIEW" && !kycApproved && (
                  <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    This member&apos;s KYC is no longer approved, so the account
                    can&apos;t be verified.
                  </p>
                )}
              </div>
            </div>

            {canDecide && review.status === "PENDING_REVIEW" && (
              <SheetFooter className="flex-row justify-end border-t">
                <Button variant="outline" onClick={() => setRejecting(true)}>
                  <XCircleIcon className="text-destructive" />
                  Reject
                </Button>
                <Button
                  disabled={!kycApproved}
                  onClick={() => setApproving(true)}
                >
                  <CheckCircle2Icon />
                  Approve
                </Button>
              </SheetFooter>
            )}

            <ApproveBankDialog
              review={review}
              open={approving}
              onOpenChange={setApproving}
              onDone={onClose}
            />
            <RejectBankDialog
              review={review}
              open={rejecting}
              onOpenChange={setRejecting}
              onDone={onClose}
            />
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
