import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { meQueryOptions } from "@/features/auth"
import {
  createAdmin,
  createRole,
  deleteRole,
  getAdmins,
  getRoles,
  setAdminActive,
  setAdminRole,
  updateRole,
} from "../api/admins"
import type { RoleInput } from "../types"

const ADMINS = ["admin", "iam", "users"] as const
const ROLES = ["admin", "iam", "roles"] as const

export function useAdmins() {
  return useQuery({ queryKey: ADMINS, queryFn: getAdmins })
}

export function useRoles() {
  return useQuery({ queryKey: ROLES, queryFn: getRoles })
}

/** Any IAM change can move counts on both lists, and the admin's own access. */
function useInvalidateIam() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "iam"] }),
      queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey }),
    ])
}

export function useCreateAdmin() {
  const invalidate = useInvalidateIam()
  return useMutation({ mutationFn: createAdmin, onSettled: invalidate })
}

export function useSetAdminRole() {
  const invalidate = useInvalidateIam()
  return useMutation({
    mutationFn: ({ id, roleId }: { id: string; roleId: string | null }) =>
      setAdminRole(id, roleId),
    onSettled: invalidate,
  })
}

export function useSetAdminActive() {
  const invalidate = useInvalidateIam()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      setAdminActive(id, active),
    onSettled: invalidate,
  })
}

export function useSaveRole() {
  const invalidate = useInvalidateIam()
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: RoleInput }) =>
      id ? updateRole(id, input) : createRole(input),
    onSettled: invalidate,
  })
}

export function useDeleteRole() {
  const invalidate = useInvalidateIam()
  return useMutation({ mutationFn: deleteRole, onSettled: invalidate })
}
