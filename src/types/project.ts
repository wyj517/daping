export type ProjectStatus = 'pending' | 'running' | 'done' | 'risk'
export type ProjectPriority = 'low' | 'medium' | 'high'

export interface Project {
  id: number
  name: string
  manager: string
  status: ProjectStatus
  priority: ProjectPriority
  progress: number
  startDate: string
  endDate: string
  description?: string
}

export interface Task {
  id: number
  projectId: number
  title: string
  owner: string
  status: ProjectStatus
  progress: number
  updatedAt: string
}

export interface ProjectLog {
  id: number
  projectId: number
  operator: string
  action: string
  time: string
}

export interface ProjectMember {
  id: number
  projectId: number
  name: string
  role: string
  email: string
}

export type ProjectCreatePayload = Omit<Project, 'id'>
export type ProjectUpdatePayload = Partial<ProjectCreatePayload> & Pick<Project, 'id'>

export interface ProjectQuery {
  keyword?: string
  status?: ProjectStatus | ''
  priority?: ProjectPriority | ''
  page: number
  pageSize: number
}
