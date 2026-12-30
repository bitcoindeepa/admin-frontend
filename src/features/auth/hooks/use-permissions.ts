import { useQuery } from "@tanstack/react-query"

import { meQueryOptions } from "../api/me"
import {
  hasPermission,
  type AdminFeature,
  type PermissionLevel,
} from "../types"

/** The signed-in admin's role and a `can(feature, level)` check. */
export function usePermissions() {
  const me = useQuery(meQueryOptions)
  return {
    ...me,
    roleName: me.data?.role ?? null,
    isSuperAdmin: me.data?.isSuperAdmin ?? false,
    can: (feature: AdminFeature, level: PermissionLevel = "read") =>
      hasPermission(me.data, feature, level),
  }
}
