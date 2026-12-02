import type { PermissionMap } from "@/features/auth"

export interface AdminUser {
  id: string
  name: string
  email: string
  active: boolean
  roleId: string | null
  roleName: string | null
  lastActiveAt: string | null
  createdAt: string
}

export interface InviteInput {
  email: string
  name: string
  roleId: string
}

export interface AdminInvite {
  id: string
  email: string
  name: string
  roleId: string
  roleName: string
  invitedBy: string | null
  expiresAt: string
  expired: boolean
  createdAt: string
}

/** After (re)sending: the link comes back only when the email wasn't sent. */
export interface SentInvite extends AdminInvite {
  emailSent: boolean
  link: string | null
}

export interface AdminRole {
  id: string
  name: string
  description: string
  isSystem: boolean
  isSuperAdmin: boolean
  permissions: PermissionMap
  adminCount: number
  createdAt: string
}

export type PermissionsInput = Partial<
  Record<keyof PermissionMap, { read: boolean; write: boolean }>
>

export interface RoleInput {
  name: string
  description: string
  permissions: PermissionsInput
}
