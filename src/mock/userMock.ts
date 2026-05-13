import type { LoginPayload, LoginResult, PermissionItem, Role, RoleOption, User } from '@/types/user'

export const users: User[] = [
  { id: 1, username: 'admin', nickname: '系统管理员', role: 'admin' },
  { id: 2, username: 'manager', nickname: '项目经理', role: 'manager' },
  { id: 3, username: 'viewer', nickname: '访客用户', role: 'viewer' }
]

export const passwords: Record<Role, string> = {
  admin: 'admin123',
  manager: 'manager123',
  viewer: 'viewer123'
}

export const permissions: PermissionItem[] = [
  { id: 'dashboard', label: '首页', roles: ['admin', 'manager', 'viewer'] },
  { id: 'projects', label: '项目管理', roles: ['admin', 'manager', 'viewer'] },
  { id: 'permission', label: '权限管理', roles: ['admin'] },
  { id: 'realtime', label: '实时大屏', roles: ['admin', 'manager'] },
  { id: 'big-data', label: '大数据列表', roles: ['admin', 'manager'] }
]

export const roleOptions: RoleOption[] = [
  { value: 'admin', label: '管理员', permissions: permissions.map((item) => item.id) },
  {
    value: 'manager',
    label: '项目经理',
    permissions: permissions.filter((item) => item.roles.includes('manager')).map((item) => item.id)
  },
  {
    value: 'viewer',
    label: '观察者',
    permissions: permissions.filter((item) => item.roles.includes('viewer')).map((item) => item.id)
  }
]

export function loginByPassword(payload: LoginPayload): LoginResult | undefined {
  const user = users.find((item) => item.username === payload.username)
  if (!user || passwords[user.role] !== payload.password) return undefined

  return {
    token: `mock-token-${user.role}-${Date.now()}`,
    user
  }
}
