import { useQuery } from "@tanstack/react-query"

import { getOAuthClient } from "../api/oauth"

/** Public details (name, logo) of the OAuth client asking for access. */
export function useOAuthClient(clientId: string | null) {
  return useQuery({
    queryKey: ["auth", "oauth-client", clientId],
    queryFn: () => getOAuthClient(clientId!),
    enabled: !!clientId,
    retry: false,
  })
}
