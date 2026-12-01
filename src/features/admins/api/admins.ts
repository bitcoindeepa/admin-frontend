import { apiFetch, apiPost } from "@/lib/api"
import type { AdminUser, CreateAdminInput } from "../types"

export const getAdmins = () => apiFetch<AdminUser[]>("/admin/admins")

export const createAdmin = (input: CreateAdminInput) =>
  apiPost<AdminUser>("/admin/admins", input)
