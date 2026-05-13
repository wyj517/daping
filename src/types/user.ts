export type Role = 'admin' | 'manager' | 'viewer'

export interface User {
  id: number
  username: string
  nickname: string
  role: Role
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  user: User
}

export interface PermissionItem {
  id: string
  label: string
  roles: Role[]
}

export interface RoleOption {
  value: Role
  label: string
  permissions: string[]
}
