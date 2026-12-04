import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** Same as the backend's minimum (Better Auth minPasswordLength). */
export const MIN_PASSWORD_LENGTH = 12

/** New password + confirm, for resetting and for accepting an invite. */
export function NewPasswordForm({
  email,
  submitLabel,
  pendingLabel,
  pending,
  error,
  onSubmit,
}: {
  /** Shown read-only, and helps password managers save the right account */
  email?: string
  submitLabel: string
  pendingLabel: string
  pending: boolean
  error: string | null
  onSubmit: (password: string) => void
}) {
  const [mismatch, setMismatch] = useState(false)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get("password"))
    if (password !== String(form.get("confirm"))) {
      setMismatch(true)
      return
    }
    setMismatch(false)
    onSubmit(password)
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        {email && (
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              readOnly
            />
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="password">New password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            required
          />
          <FieldDescription>
            At least {MIN_PASSWORD_LENGTH} characters
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm">Confirm password</FieldLabel>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            required
          />
        </Field>
        {mismatch && <FieldError>The passwords don&apos;t match</FieldError>}
        {error && <FieldError>{error}</FieldError>}
        <Field>
          <Button type="submit" disabled={pending}>
            {pending ? pendingLabel : submitLabel}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
