import { apiPost } from "@/lib/api"

export interface InvitePreview {
  email: string
  name: string
  roleName: string
}

/** The invite behind a link (404: used, revoked or replaced; 410: expired). */
export const lookupInvite = (token: string) =>
  apiPost<InvitePreview>("/admin/invites/lookup", { token })

export const acceptInvite = (token: string, password: string) =>
  apiPost<{ email: string }>("/admin/invites/accept", { token, password })
