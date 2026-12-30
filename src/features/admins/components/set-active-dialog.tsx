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

import { useSetAdminActive } from "../hooks/use-admins"
import type { AdminUser } from "../types"

/** Deactivate (signs them out everywhere) or reactivate an admin. */
export function SetActiveDialog({
  admin,
  onClose,
}: {
  admin: AdminUser | null
  onClose: () => void
}) {
  const setActive = useSetAdminActive()
  const deactivating = admin?.active ?? true

  const onConfirm = () => {
    if (!admin) return
    setActive.mutate(
      { id: admin.id, active: !admin.active },
      {
        onSuccess: (updated) => {
          toast.success(
            updated.active
              ? `${updated.name} can sign in again`
              : `${updated.name} is deactivated and signed out`
          )
          onClose()
        },
        onError: (error) => toast.error(error.message),
      }
    )
  }

  return (
    <AlertDialog
      open={!!admin}
      onOpenChange={(next) => !next && !setActive.isPending && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {deactivating ? "Deactivate" : "Reactivate"} {admin?.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {deactivating
              ? "They are signed out everywhere and can't sign in, or use Claude (MCP), until reactivated."
              : "They can sign in again with their role."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={setActive.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant={deactivating ? "destructive" : "default"}
            disabled={setActive.isPending}
            onClick={onConfirm}
          >
            {setActive.isPending
              ? "Saving…"
              : deactivating
                ? "Deactivate"
                : "Reactivate"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
