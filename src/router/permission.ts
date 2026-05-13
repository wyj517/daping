import type { RouteRecordRaw } from 'vue-router'
import router from './index'
import { appRoutes, filterRoutesByRole } from './routes'
import { useUserStore } from '@/stores/user'
import type { Role } from '@/types/user'

let dynamicRouteNames = new Set<string>()

export function resetDynamicRoutes() {
  dynamicRouteNames.forEach((name) => {
    if (router.hasRoute(name)) router.removeRoute(name)
  })
  dynamicRouteNames = new Set()
}

// 动态路由：登录后根据角色把可访问页面挂到 Layout 下。
export function setupDynamicRoutes(role: Role) {
  resetDynamicRoutes()
  const routes = filterRoutesByRole(appRoutes, role)
  routes.forEach((route) => {
    router.addRoute('Layout', route)
    if (route.name) dynamicRouteNames.add(String(route.name))
  })
  return routes
}

function hasDynamicRoutes() {
  return dynamicRouteNames.size > 0
}

export function setupRouterGuard() {
  router.beforeEach(async (to) => {
    const userStore = useUserStore()

    if (to.path === '/login') {
      if (userStore.token && userStore.user) return '/dashboard'
      return true
    }

    if (!userStore.token) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }

    if (!userStore.user) {
      await userStore.loadProfile()
    }

    if (userStore.user && !hasDynamicRoutes()) {
      setupDynamicRoutes(userStore.user.role)
      return { ...to, replace: true }
    }

    const roles = to.meta.roles as Role[] | undefined
    if (roles?.length && userStore.user && !roles.includes(userStore.user.role)) {
      return '/dashboard'
    }

    document.title = `${to.meta.title ?? '后台'} - Smart Project Dashboard`
    return true
  })
}

export function getAccessibleMenu(role?: Role): RouteRecordRaw[] {
  if (!role) return []
  return filterRoutesByRole(appRoutes, role).filter((route) => !route.meta?.hidden)
}
