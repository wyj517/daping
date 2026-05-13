import { defineStore } from 'pinia'
import { request } from '@/api/request'
import type { Project, ProjectLog } from '@/types/project'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    projects: [] as Project[],
    logs: [] as ProjectLog[],
    loading: false
  }),
  getters: {
    projectTotal: (state) => state.projects.length,
    runningTotal: (state) => state.projects.filter((item) => item.status === 'running').length,
    riskTotal: (state) => state.projects.filter((item) => item.status === 'risk').length,
    doneTotal: (state) => state.projects.filter((item) => item.status === 'done').length
  },
  actions: {
    async loadDashboard() {
      this.loading = true
      try {
        const result = await request<{ projects: Project[]; logs: ProjectLog[] }>({
          url: '/dashboard',
          method: 'get'
        })
        this.projects = result.data.projects
        this.logs = result.data.logs
      } finally {
        this.loading = false
      }
    }
  }
})
