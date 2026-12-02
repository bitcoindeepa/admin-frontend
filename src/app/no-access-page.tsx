import { ShieldOffIcon } from "lucide-react"

import { usePermissions, useSignOut } from "@/features/auth"
import { Button } from "@/components/ui/button"

/** Signed in, but the admin's role grants no page (or no role at all). */
export function NoAccessPage() {
  const { roleName } = usePermissions()
  const signOut = useSignOut()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <ShieldOffIcon className="size-7 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-semibold">No access yet</h1>
      <p className="text-muted-foreground">
        {roleName
          ? `Your role (${roleName}) doesn't include any page here.`
          : "Your account doesn't have a role yet."}{" "}
        Ask an admin who manages admins to give you one.
      </p>
      <Button
        variant="outline"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
      >
        Log out
      </Button>
    </div>
  )
}
