import { apiDelete, apiFetch, apiPatch, apiPost } from "@/lib/api"
import type {
  AdminRole,
  AdminUser,
  CreateAdminInput,
  RoleInput,
} from "../types"

export const getAdmins = () => apiFetch<AdminUser[]>("/admin/iam/users")

export const createAdmin = (input: CreateAdminInput) =>
  apiPost<AdminUser>("/admin/iam/users", input)

export const setAdminRole = (id: string, roleId: string | null) =>
  apiPatch<AdminUser>(`/admin/iam/users/${encodeURIComponent(id)}/role`, {
    roleId,
  })

export const setAdminActive = (id: string, active: boolean) =>
  apiPatch<AdminUser>(`/admin/iam/users/${encodeURIComponent(id)}/active`, {
    active,
  })

export const getRoles = () => apiFetch<AdminRole[]>("/admin/iam/roles")

export const createRole = (input: RoleInput) =>
  apiPost<AdminRole>("/admin/iam/roles", input)

export const updateRole = (id: string, input: Partial<RoleInput>) =>
  apiPatch<AdminRole>(`/admin/iam/roles/${id}`, input)

export const deleteRole = (id: string) =>
  apiDelete<{ id: string }>(`/admin/iam/roles/${id}`)
