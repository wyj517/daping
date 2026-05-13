import { createRouter, createWebHistory } from 'vue-router'
import BasicLayout from '@/layouts/BasicLayout.vue'
import { staticRoutes, notFoundRoute } from './routes'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...staticRoutes,
    {
      path: '/',
      name: 'Layout',
      component: BasicLayout,
      redirect: '/dashboard',
      children: []
    },
    notFoundRoute
  ],
  scrollBehavior: () => ({ top: 0 })
})

export default router
