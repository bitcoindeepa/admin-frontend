import { apiFetch, apiPost } from "@/lib/api-utils"
import type { AdminUser, CreateAdminInput } from "@/types/admin"

export const getAdmins = () => apiFetch<AdminUser[]>("/admin/admins")

export const createAdmin = (input: CreateAdminInput) =>
  apiPost<AdminUser>("/admin/admins", input)
