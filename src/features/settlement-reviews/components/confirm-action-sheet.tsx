import { TriangleAlertIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

import { useReviewAction, type ReviewAction } from "../api/settlement-reviews"

export interface PendingAction {
  action: ReviewAction
  title: string
  /** What happens, and what to check first */
  description: string
  /** Shown prominently above the details: what could go wrong */
  warning?: string
  /** Label/value pairs identifying the item */
  details: [string, React.ReactNode][]
  confirmLabel: string
  done: string
  destructive?: boolean
}

/**
 * Every fix here moves money or changes billing, so each one is confirmed in
 * a sheet that says what to check first.
 */
export function ConfirmActionSheet({
  pending,
  onClose,
}: {
  pending: PendingAction | null
  onClose: () => void
}) {
  const mutation = useReviewAction()

  const onConfirm = async () => {
    if (!pending) return
    try {
      await mutation.mutateAsync(pending.action)
      toast.success(pending.done)
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed")
    }
  }

  return (
    <Sheet
      open={pending !== null}
      onOpenChange={(open) => !open && !mutation.isPending && onClose()}
    >
      <SheetContent className="w-full sm:max-w-md">
        {pending && (
          <>
            <SheetHeader>
              <SheetTitle>{pending.title}</SheetTitle>
              <SheetDescription>{pending.description}</SheetDescription>
            </SheetHeader>
            {pending.warning && (
              <div
                role="alert"
                className="mx-4 flex gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
              >
                <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                <p>{pending.warning}</p>
              </div>
            )}
            <div className="mx-4 flex flex-col gap-2 rounded-md border bg-muted/40 p-3 text-sm">
              {pending.details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="text-right font-medium break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <SheetFooter className="flex-row justify-end border-t">
              <Button
                variant="outline"
                disabled={mutation.isPending}
                onClick={onClose}
              >
                Back
              </Button>
              <Button
                variant={pending.destructive ? "destructive" : "default"}
                disabled={mutation.isPending}
                onClick={() => void onConfirm()}
              >
                {mutation.isPending ? "Working…" : pending.confirmLabel}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
