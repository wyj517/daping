import type { RouteRecordRaw } from 'vue-router'
import type { Role } from '@/types/user'

export const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', hidden: true }
  }
]

export const appRoutes: RouteRecordRaw[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: {
      title: '首页',
      icon: 'DataBoard',
      requiresAuth: true,
      keepAlive: true,
      roles: ['admin', 'manager', 'viewer']
    }
  },
  {
    path: '/projects',
    name: 'ProjectList',
    component: () => import('@/views/ProjectList.vue'),
    meta: {
      title: '项目列表',
      icon: 'FolderOpened',
      requiresAuth: true,
      keepAlive: true,
      roles: ['admin', 'manager', 'viewer']
    }
  },
  {
    path: '/projects/:id',
    name: 'ProjectDetail',
    component: () => import('@/views/ProjectDetail.vue'),
    meta: {
      title: '项目详情',
      requiresAuth: true,
      hidden: true,
      roles: ['admin', 'manager', 'viewer']
    }
  },
  {
    path: '/permission',
    name: 'Permission',
    component: () => import('@/views/Permission.vue'),
    meta: {
      title: '权限管理',
      icon: 'Lock',
      requiresAuth: true,
      roles: ['admin']
    }
  },
  {
    path: '/realtime',
    name: 'RealtimeScreen',
    component: () => import('@/views/RealtimeScreen.vue'),
    meta: {
      title: '实时大屏',
      icon: 'Monitor',
      requiresAuth: true,
      roles: ['admin', 'manager']
    }
  },
  {
    path: '/big-data',
    name: 'BigDataList',
    component: () => import('@/views/BigDataList.vue'),
    meta: {
      title: '大数据列表',
      icon: 'Tickets',
      requiresAuth: true,
      keepAlive: true,
      roles: ['admin', 'manager']
    }
  }
]

export const notFoundRoute: RouteRecordRaw = {
  path: '/:pathMatch(.*)*',
  name: 'NotFound',
  component: () => import('@/views/Dashboard.vue'),
  meta: { hidden: true }
}

export function filterRoutesByRole(routes: RouteRecordRaw[], role: Role) {
  return routes.filter((route) => {
    const roles = route.meta?.roles as Role[] | undefined
    return !roles || roles.includes(role)
  })
}
