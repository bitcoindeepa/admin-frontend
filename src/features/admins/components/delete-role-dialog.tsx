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

import { useDeleteRole } from "../hooks/use-admins"
import type { AdminRole } from "../types"

export function DeleteRoleDialog({
  role,
  onClose,
}: {
  role: AdminRole | null
  onClose: () => void
}) {
  const remove = useDeleteRole()

  const onConfirm = () => {
    if (!role) return
    remove.mutate(role.id, {
      onSuccess: () => {
        toast.success(`${role.name} deleted`)
        onClose()
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <AlertDialog
      open={!!role}
      onOpenChange={(next) => !next && !remove.isPending && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {role?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {role?.adminCount
              ? `${role.adminCount} admin${role.adminCount === 1 ? " has" : "s have"} this role. Give them another role first.`
              : "Nobody has this role. This can't be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={remove.isPending || !!role?.adminCount}
            onClick={onConfirm}
          >
            {remove.isPending ? "Deleting…" : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
