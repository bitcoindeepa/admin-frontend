import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useRejectBank } from "../hooks/use-bank-reviews"
import type { BankReview } from "../types"

const DEFAULT_REJECT_REASON =
  "Account holder name does not match the verified identity"

export function RejectBankDialog({
  review,
  open,
  onOpenChange,
  onDone,
}: {
  review: BankReview
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: () => void
}) {
  const [reason, setReason] = useState(DEFAULT_REJECT_REASON)
  const reject = useRejectBank()

  const close = (next: boolean) => {
    // Esc / outside click mid-request would drop the reason and hide a failure
    if (!next && reject.isPending) return
    if (!next) setReason(DEFAULT_REJECT_REASON)
    onOpenChange(next)
  }

  const onReject = async () => {
    if (!reason.trim()) return
    try {
      await reject.mutateAsync({ id: review.id, reason: reason.trim() })
      toast.success("Bank account rejected")
      setReason(DEFAULT_REJECT_REASON)
      onOpenChange(false)
      onDone()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Reject failed")
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject bank account</DialogTitle>
          <DialogDescription>
            {review.bankName}{" "}
            <span className="font-mono">{review.accountNumber}</span>. The
            member sees this reason and can submit again.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="bank-reject-reason">
            Reason (sent to the member)
          </Label>
          <Textarea
            id="bank-reject-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={1000}
            rows={4}
            className="resize-none"
          />
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            disabled={reject.isPending}
            onClick={() => close(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={reject.isPending || !reason.trim()}
            onClick={() => void onReject()}
          >
            {reject.isPending ? "Rejecting…" : "Reject account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
