import { useMutation, useQuery } from "@tanstack/react-query"
import { parseAsString, useQueryState } from "nuqs"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api"

import { acceptInvite, lookupInvite } from "../api/invite"
import { AuthShell } from "../components/auth-shell"
import { NewPasswordForm } from "../components/new-password-form"
import { useSignIn } from "../hooks/use-sign-in"

/** /accept-invite?token=…: set a password and join with the invite's role. */
export function AcceptInvitePage() {
  const navigate = useNavigate()
  const [token] = useQueryState("token", parseAsString)
  const invite = useQuery({
    queryKey: ["auth", "invite", token],
    queryFn: () => lookupInvite(token ?? ""),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  })
  const signIn = useSignIn()
  const accept = useMutation({
    mutationFn: async (password: string) => {
      const { email } = await acceptInvite(token ?? "", password)
      return { email, password }
    },
    // Straight in with the new account
    onSuccess: ({ email, password }) =>
      signIn.mutate(
        { email, password },
        {
          onSuccess: () => {
            toast.success("Welcome to BitcoinDeepa Admin")
            navigate("/", { replace: true })
          },
          // The account exists even though signing in didn't work: say so,
          // or it looks like accepting the invite failed
          onError: () => {
            toast.success("Your account is ready. Please sign in.")
            navigate("/login", { replace: true })
          },
        }
      ),
  })

  if (!token || invite.isError) {
    const expired =
      invite.error instanceof ApiError && invite.error.status === 410
    return (
      <AuthShell
        title={expired ? "Invite expired" : "Invite not valid"}
        description={
          !token
            ? "This invite link is missing its code. Open the link from the email again."
            : invite.error instanceof ApiError
              ? invite.error.message
              : "Couldn't check this invite. Try again in a moment."
        }
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/login" />}
        >
          Go to sign in
        </Button>
      </AuthShell>
    )
  }

  if (invite.isPending) {
    return (
      <AuthShell title="Checking your invite…">
        <Skeleton className="h-48 w-full" />
      </AuthShell>
    )
  }

  const { email, name, roleName } = invite.data
  return (
    <AuthShell
      title={`Welcome, ${name}`}
      description={
        <>
          You&apos;re invited as <strong>{roleName}</strong>. Pick a password to
          finish.
        </>
      }
    >
      <NewPasswordForm
        email={email}
        submitLabel="Create account"
        pendingLabel="Creating…"
        pending={accept.isPending || signIn.isPending}
        error={accept.error?.message ?? null}
        onSubmit={(password) => accept.mutate(password)}
      />
    </AuthShell>
  )
}
