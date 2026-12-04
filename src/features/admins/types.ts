export const MIN_ADMIN_PASSWORD_LENGTH = 12

export interface AdminUser {
  id: string
  name: string
  email: string
  banned: boolean
  createdAt: string
}

export interface CreateAdminInput {
  email: string
  name: string
  password: string
}
