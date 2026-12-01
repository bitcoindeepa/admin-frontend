import { authClient, type Session } from "@/lib/auth-client"

export const ADMIN_ROLE = "admin"

export async function getSession(): Promise<Session | null> {
  const { data, error } = await authClient.getSession()
  if (error) throw new Error(error.message ?? "Failed to load session")
  return data
}

export const isAdmin = (session: Session | null | undefined) =>
  session?.user.role === ADMIN_ROLE
