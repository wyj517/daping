import { defineStore } from 'pinia'
import {
  addProject,
  editProject,
  fetchProjectDetail,
  fetchProjects,
  removeProjects
} from '@/api/project'
import type { PageResult } from '@/types/common'
import type { Project, ProjectCreatePayload, ProjectQuery, ProjectUpdatePayload } from '@/types/project'

export const useProjectStore = defineStore('project', {
  state: () => ({
    list: [] as Project[],
    total: 0,
    loading: false,
    detailCache: new Map<number, Awaited<ReturnType<typeof fetchProjectDetail>>['data']>()
  }),
  actions: {
    async loadProjects(query: ProjectQuery) {
      this.loading = true
      try {
        const result = await fetchProjects(query)
        const page: PageResult<Project> = result.data
        this.list = page.list
        this.total = page.total
      } finally {
        this.loading = false
      }
    },
    async loadDetail(id: number) {
      if (this.detailCache.has(id)) return this.detailCache.get(id)
      const result = await fetchProjectDetail(id)
      this.detailCache.set(id, result.data)
      return result.data
    },
    async create(payload: ProjectCreatePayload) {
      await addProject(payload)
    },
    async update(payload: ProjectUpdatePayload) {
      await editProject(payload)
      this.detailCache.delete(payload.id)
    },
    async remove(ids: number[]) {
      await removeProjects(ids)
      ids.forEach((id) => this.detailCache.delete(id))
    }
  }
})
