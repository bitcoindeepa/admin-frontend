import { redirect, type LoaderFunctionArgs } from "react-router"

import { isAdmin, sessionQueryOptions } from "./session"
import { hasOAuthRequest } from "./auth-client"
import { meQueryOptions } from "./me"
import { hasPermission, type AdminFeature } from "../types"
import { ApiError } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { defaultPath } from "@/lib/route-access"

/**
 * Only allow same-app paths as post-login redirects. Resolving against our own
 * origin catches every way of naming another host ("//x", "/\x", "https:x").
 */
export function safeRedirect(to: string | null | undefined) {
  if (!to) return "/"
  try {
    const url = new URL(to, window.location.origin)
    if (url.origin === window.location.origin) {
      return url.pathname + url.search + url.hash
    }
  } catch {
    // not a URL at all
  }
  return "/"
}

/**
 * Current session, or null if signed out or the API can't be reached.
 * queryClient.query respects staleTime, so a session invalidated by sign-in or
 * sign-out is refetched instead of served stale from cache.
 */
async function loadSession() {
  try {
    return await queryClient.query(sessionQueryOptions)
  } catch {
    return null
  }
}

/** Loader for protected routes: send anyone who isn't an admin to /login. */
export async function requireAdmin({ request }: LoaderFunctionArgs) {
  const session = await loadSession()
  if (!isAdmin(session)) {
    const { pathname, search } = new URL(request.url)
    throw redirect(`/login?redirect=${encodeURIComponent(pathname + search)}`)
  }
  return null
}

/** Where /login sends the admin back to after signing in */
const loginRedirect = (request: Request) => {
  const { pathname, search } = new URL(request.url)
  return redirect(`/login?redirect=${encodeURIComponent(pathname + search)}`)
}

/**
 * The admin's role and permissions. Only a 401 (session gone) or 403 (not an
 * admin any more) means "sign in again": then the cached session is dropped,
 * so /login doesn't see it and bounce straight back. Any other failure (5xx,
 * network) is thrown to the route's error page, which can retry; sending it
 * to /login would loop, since the session is still valid.
 */
async function loadMe(request: Request) {
  try {
    return await queryClient.query(meQueryOptions)
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      queryClient.removeQueries({ queryKey: ["auth"] })
      throw loginRedirect(request)
    }
    throw error
  }
}

/**
 * Loader for a page behind a feature: without read on it, go to the first
 * page this admin may see (or /no-access). The API refuses it anyway; this
 * just avoids a page of errors.
 */
export const requireFeature =
  (feature: AdminFeature) =>
  async ({ request }: LoaderFunctionArgs) => {
    const me = await loadMe(request)
    if (!hasPermission(me, feature)) {
      throw redirect(defaultPath((f, level) => hasPermission(me, f, level)))
    }
    return null
  }

/** Loader for "/": the first page this admin may see. */
export async function redirectToDefault({ request }: LoaderFunctionArgs) {
  const me = await loadMe(request)
  return redirect(defaultPath((f, level) => hasPermission(me, f, level)))
}

/**
 * Loader for /login: already signed-in admins go straight to the app - unless
 * the backend's OAuth server sent them here to sign in again (prompt=login):
 * then the sign-in itself continues that request.
 */
export async function redirectIfSignedIn({ request }: LoaderFunctionArgs) {
  if (hasOAuthRequest(new URL(request.url).search)) return null
  const session = await loadSession()
  if (isAdmin(session)) {
    throw redirect(
      safeRedirect(new URL(request.url).searchParams.get("redirect"))
    )
  }
  return null
}
