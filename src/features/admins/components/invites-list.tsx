import { MailIcon, RotateCcwIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatDateTime } from "@/lib/format"

import { useResendInvite, useRevokeInvite } from "../hooks/use-admins"
import type { AdminInvite, SentInvite } from "../types"

/** Open invites: resend (new link, 7 more days) or revoke. */
export function InvitesList({
  invites,
  canWrite,
  onNotEmailed,
}: {
  invites: AdminInvite[]
  canWrite: boolean
  onNotEmailed: (invite: SentInvite) => void
}) {
  const resend = useResendInvite()
  const revoke = useRevokeInvite()
  const busy = resend.isPending || revoke.isPending

  if (invites.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-10 text-center">
        <MailIcon className="size-8 text-muted-foreground" />
        <p className="font-medium">No open invites</p>
        <p className="text-sm text-muted-foreground">
          Invited admins show here until they accept.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      {invites.map((invite) => (
        <Card key={invite.id}>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{invite.name}</span>
                <StatusBadge tone={invite.expired ? "danger" : "pending"}>
                  {invite.expired ? "Expired" : "Pending"}
                </StatusBadge>
              </div>
              <span className="truncate text-sm text-muted-foreground">
                {invite.email} · {invite.roleName}
              </span>
              <span className="text-xs text-muted-foreground">
                {invite.invitedBy ? `By ${invite.invitedBy} · ` : ""}
                {invite.expired ? "Expired" : "Expires"}{" "}
                {formatDateTime(invite.expiresAt)}
              </span>
            </div>
            {canWrite && (
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    resend.mutate(invite.id, {
                      onSuccess: (sent) =>
                        sent.emailSent
                          ? toast.success(`New link sent to ${sent.email}`)
                          : onNotEmailed(sent),
                      onError: (error) => toast.error(error.message),
                    })
                  }
                >
                  <RotateCcwIcon />
                  Resend
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    revoke.mutate(invite.id, {
                      onSuccess: () =>
                        toast.success(`Invite for ${invite.email} revoked`),
                      onError: (error) => toast.error(error.message),
                    })
                  }
                >
                  <XIcon className="text-destructive" />
                  Revoke
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
