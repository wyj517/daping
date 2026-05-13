import 'vue-router'
import type { Role } from './user'

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export type Nullable<T> = T | null

// 泛型 + extends：约束入参必须有 id，常用于表格行操作。
export type WithId<T extends { id: number }> = T

// infer 类型体操示例 1：提取 Promise 内部值。
export type UnwrapPromise<T> = T extends Promise<infer R> ? R : T

// infer 类型体操示例 2：提取数组元素类型。
export type ArrayItem<T> = T extends Array<infer R> ? R : never

// utility types：Record 将角色映射到菜单 key 列表。
export type RoleMenuMap = Record<Role, string[]>

export type Fn = (...args: unknown[]) => unknown
export type FnReturn<T extends Fn> = ReturnType<T>
export type FnParams<T extends Fn> = Parameters<T>

// declaration merging 示例：扩展 vue-router 的 RouteMeta 类型。
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    roles?: Role[]
    requiresAuth?: boolean
    keepAlive?: boolean
    hidden?: boolean
  }
}
