import { useMutation } from "@tanstack/react-query"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { requestPasswordReset } from "../api/password"
import { AuthShell } from "../components/auth-shell"

/** /forgot-password: email a reset link. */
export function ForgotPasswordPage() {
  const send = useMutation({ mutationFn: requestPasswordReset })

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send.mutate(String(new FormData(event.currentTarget).get("email")).trim())
  }

  if (send.isSuccess) {
    return (
      <AuthShell
        title="Check your email"
        description="If that email belongs to an admin, a reset link is on its way. It works once, for 1 hour."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/login" />}
        >
          Back to sign in
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Forgot your password?"
      description="Enter your admin email and we'll send you a link to set a new one."
    >
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              required
            />
          </Field>
          {send.error && <FieldError>{send.error.message}</FieldError>}
          <Field>
            <Button type="submit" disabled={send.isPending}>
              {send.isPending ? "Sending…" : "Send reset link"}
            </Button>
            <FieldDescription className="text-center">
              <Link to="/login">Back to sign in</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </AuthShell>
  )
}
