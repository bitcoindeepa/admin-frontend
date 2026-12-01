import { CheckCircle2Icon } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useApproveBank } from "../hooks/use-bank-reviews"
import type { BankReview } from "../types"

/** Confirm before verifying: approving registers the account for payouts. */
export function ApproveBankDialog({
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
  const approve = useApproveBank()

  const onApprove = async () => {
    try {
      await approve.mutateAsync(review.id)
      toast.success("Bank account verified")
      onOpenChange(false)
      onDone()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Approve failed")
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && approve.isPending) return
        onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Approve this bank account?</AlertDialogTitle>
          <AlertDialogDescription>
            Payouts for {review.verifiedName ?? review.accountName} will go to{" "}
            {review.bankName}{" "}
            <span className="font-mono">{review.accountNumber}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={approve.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button disabled={approve.isPending} onClick={() => void onApprove()}>
            <CheckCircle2Icon />
            {approve.isPending ? "Approving…" : "Yes, approve"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
