/** RBAC features; keep in sync with the backend's ADMIN_FEATURES. */
export const ADMIN_FEATURES = [
  "dashboard",
  "member",
  "transaction",
  "bank_review",
  "settlement_review",
  "log",
  "iam",
  "mcp",
] as const

export type AdminFeature = (typeof ADMIN_FEATURES)[number]

export type PermissionLevel = "read" | "write"

export interface FeaturePermission {
  read: boolean
  write: boolean
}

export type PermissionMap = Record<AdminFeature, FeaturePermission>

export interface FeatureInfo {
  key: AdminFeature
  label: string
  description: string
  /** null: the feature has nothing to change */
  writeLabel: string | null
}

/** GET /admin/me: the signed-in admin, their role and what it allows. */
export interface AdminMe {
  id: string
  name: string
  email: string
  role: string | null
  roleId: string | null
  isSuperAdmin: boolean
  permissions: PermissionMap
  features: FeatureInfo[]
}

export function hasPermission(
  me: Pick<AdminMe, "isSuperAdmin" | "permissions"> | null | undefined,
  feature: AdminFeature,
  level: PermissionLevel = "read"
): boolean {
  if (!me) return false
  if (me.isSuperAdmin) return true
  return me.permissions[feature]?.[level] ?? false
}
