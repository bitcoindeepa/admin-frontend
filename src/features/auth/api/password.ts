import { authClient } from "./auth-client"

/** Emails a reset link if the address belongs to an admin (same answer either way). */
export async function requestPasswordReset(email: string) {
  const { error } = await authClient.requestPasswordReset({
    email,
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw new Error(error.message ?? "Couldn't send the reset link")
}

export async function resetPassword(token: string, newPassword: string) {
  const { error } = await authClient.resetPassword({ token, newPassword })
  if (error) {
    throw new Error(
      error.code === "INVALID_TOKEN"
        ? "This reset link is not valid any more. Ask for a new one."
        : (error.message ?? "Couldn't reset the password")
    )
  }
}
