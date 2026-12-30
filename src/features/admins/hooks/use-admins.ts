import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { meQueryOptions } from "@/features/auth"
import {
  createInvite,
  createRole,
  deleteRole,
  getAdmins,
  getInvites,
  getRoles,
  resendInvite,
  revokeInvite,
  setAdminActive,
  setAdminRole,
  updateRole,
} from "../api/admins"
import type { RoleInput } from "../types"

const ADMINS = ["admin", "iam", "users"] as const
const ROLES = ["admin", "iam", "roles"] as const
const INVITES = ["admin", "iam", "invites"] as const

export function useAdmins() {
  return useQuery({ queryKey: ADMINS, queryFn: getAdmins })
}

export function useInvites() {
  return useQuery({ queryKey: INVITES, queryFn: getInvites })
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

export function useCreateInvite() {
  const invalidate = useInvalidateIam()
  return useMutation({ mutationFn: createInvite, onSettled: invalidate })
}

export function useResendInvite() {
  const invalidate = useInvalidateIam()
  return useMutation({ mutationFn: resendInvite, onSettled: invalidate })
}

export function useRevokeInvite() {
  const invalidate = useInvalidateIam()
  return useMutation({ mutationFn: revokeInvite, onSettled: invalidate })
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
