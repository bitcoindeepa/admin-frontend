import { queryOptions } from "@tanstack/react-query"

import { authClient, type Session } from "./auth-client"

export const ADMIN_ROLE = "admin"

export async function getSession(): Promise<Session | null> {
  const { data, error } = await authClient.getSession()
  if (error) throw new Error(error.message ?? "Failed to load session")
  return data
}

export const isAdmin = (session: Session | null | undefined) =>
  session?.user.role === ADMIN_ROLE

export const sessionQueryOptions = queryOptions({
  queryKey: ["auth", "session"],
  queryFn: getSession,
  staleTime: 5 * 60_000,
  // Route loaders wait on this; don't stall navigation retrying an unreachable API
  retry: false,
})
