import { request } from './request'
import type { PageResult } from '@/types/common'
import type {
  Project,
  ProjectCreatePayload,
  ProjectLog,
  ProjectMember,
  ProjectQuery,
  ProjectUpdatePayload,
  Task
} from '@/types/project'

export interface ProjectDetailResult {
  project: Project
  tasks: Task[]
  members: ProjectMember[]
  logs: ProjectLog[]
}

export function fetchProjects(params: ProjectQuery) {
  return request<PageResult<Project>>({ url: '/projects', method: 'get', params })
}

export function fetchProjectDetail(id: number) {
  return request<ProjectDetailResult>({ url: `/projects/${id}`, method: 'get' })
}

export function addProject(data: ProjectCreatePayload) {
  return request<Project>({ url: '/projects', method: 'post', data })
}

export function editProject(data: ProjectUpdatePayload) {
  return request<Project>({ url: '/projects', method: 'put', data })
}

export function removeProjects(ids: number[]) {
  return request<number[]>({ url: '/projects', method: 'delete', data: { ids } })
}

export function fetchTasks() {
  return request<Task[]>({ url: '/tasks', method: 'get' })
}
