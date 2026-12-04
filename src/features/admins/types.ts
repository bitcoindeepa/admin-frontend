import type { PermissionMap } from "@/features/auth"

export const MIN_ADMIN_PASSWORD_LENGTH = 12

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

export interface CreateAdminInput {
  email: string
  name: string
  password: string
  roleId: string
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
