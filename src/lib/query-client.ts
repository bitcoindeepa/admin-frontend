import { QueryCache, QueryClient } from "@tanstack/react-query"

import { ApiError } from "@/lib/api"

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (!(error instanceof ApiError)) return
      // Session expired or revoked: start over at the login page
      if (error.status === 401) {
        const here = window.location.pathname + window.location.search
        window.location.assign(`/login?redirect=${encodeURIComponent(here)}`)
        return
      }
      // 403 is usually "your role can't see this" (RBAC), shown where it
      // happened. Sending it to /login would loop: the session is valid, so
      // /login sends the admin straight back. The role may have changed, so
      // reload it; the route guards handle an admin who isn't one any more.
      // Not for the auth queries themselves, or a 403 there would refetch forever.
      if (error.status === 403 && query.queryKey[0] !== "auth") {
        void queryClient.invalidateQueries({ queryKey: ["auth", "me"] })
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (count, error) =>
        !(error instanceof ApiError && error.status < 500) && count < 1,
      refetchOnWindowFocus: false,
    },
  },
})
