import { request } from './request'
import type { LoginPayload, LoginResult, PermissionItem, RoleOption, User } from '@/types/user'

export function login(data: LoginPayload) {
  return request<LoginResult>({ url: '/login', method: 'post', data })
}

export function fetchUserProfile() {
  return request<User>({ url: '/user/profile', method: 'get' })
}

export function fetchPermissionPage() {
  return request<{ users: User[]; permissions: PermissionItem[]; roleOptions: RoleOption[] }>({
    url: '/permissions',
    method: 'get'
  })
}
