import { useMutation } from "@tanstack/react-query"
import { parseAsString, useQueryState } from "nuqs"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

import { resetPassword } from "../api/password"
import { AuthShell } from "../components/auth-shell"
import { NewPasswordForm } from "../components/new-password-form"

/** /reset-password?token=…: the link from the reset email. */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [token] = useQueryState("token", parseAsString)
  const reset = useMutation({
    mutationFn: (password: string) => resetPassword(token ?? "", password),
    onSuccess: () => {
      toast.success("Password changed. Sign in with the new one.")
      navigate("/login", { replace: true })
    },
  })

  if (!token) {
    return (
      <AuthShell
        title="Link incomplete"
        description="This reset link is missing its code. Open the link from the email again, or ask for a new one."
      >
        <Button nativeButton={false} render={<Link to="/forgot-password" />}>
          Send a new link
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Set a new password"
      description="You'll be signed out on every device."
    >
      <NewPasswordForm
        submitLabel="Change password"
        pendingLabel="Saving…"
        pending={reset.isPending}
        error={reset.error?.message ?? null}
        onSubmit={(password) => reset.mutate(password)}
      />
      {reset.error && (
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/forgot-password" />}
        >
          Send a new link
        </Button>
      )}
    </AuthShell>
  )
}
