import type { PageResult } from '@/types/common'
import type {
  Project,
  ProjectCreatePayload,
  ProjectLog,
  ProjectMember,
  ProjectQuery,
  ProjectStatus,
  ProjectUpdatePayload,
  Task
} from '@/types/project'

const managers = ['张敏', '李雷', '王强', '赵云', 'Alice', 'Bob']
const statuses: ProjectStatus[] = ['pending', 'running', 'done', 'risk']
const priorities: Project['priority'][] = ['low', 'medium', 'high']

let projectId = 30

export let projectList: Project[] = Array.from({ length: 30 }, (_, index) => {
  const id = index + 1
  const status = statuses[index % statuses.length]
  return {
    id,
    name: `企业数字化项目 ${id}`,
    manager: managers[index % managers.length],
    status,
    priority: priorities[index % priorities.length],
    progress: status === 'done' ? 100 : Math.min(96, 12 + ((index * 11) % 88)),
    startDate: `2026-${String((index % 6) + 1).padStart(2, '0')}-01`,
    endDate: `2026-${String((index % 6) + 7).padStart(2, '0')}-28`,
    description: '用于练习企业后台常见的项目协作、权限与数据展示流程。'
  }
})

export const projectMembers: ProjectMember[] = projectList.flatMap((project) =>
  ['产品经理', '前端工程师', '后端工程师'].map((role, index) => ({
    id: project.id * 10 + index,
    projectId: project.id,
    name: `${role}-${project.id}`,
    role,
    email: `member${project.id}${index}@example.com`
  }))
)

export const projectLogs: ProjectLog[] = projectList.flatMap((project) =>
  ['创建项目', '更新进度', '同步风险'].map((action, index) => ({
    id: project.id * 10 + index,
    projectId: project.id,
    operator: managers[(project.id + index) % managers.length],
    action,
    time: `2026-05-${String((project.id % 20) + 1).padStart(2, '0')} 10:${String(
      index * 12
    ).padStart(2, '0')}`
  }))
)

export const taskList: Task[] = Array.from({ length: 10000 }, (_, index) => {
  const projectIdOfTask = (index % 30) + 1
  return {
    id: index + 1,
    projectId: projectIdOfTask,
    title: `任务 ${index + 1} - ${index % 2 ? '接口联调' : '页面开发'}`,
    owner: managers[index % managers.length],
    status: statuses[index % statuses.length],
    progress: Math.min(100, (index * 7) % 101),
    updatedAt: `2026-05-${String((index % 28) + 1).padStart(2, '0')}`
  }
})

export function queryProjects(query: ProjectQuery): PageResult<Project> {
  const keyword = query.keyword?.trim().toLowerCase()
  const filtered = projectList.filter((item) => {
    const matchKeyword = keyword
      ? item.name.toLowerCase().includes(keyword) || item.manager.toLowerCase().includes(keyword)
      : true
    const matchStatus = query.status ? item.status === query.status : true
    const matchPriority = query.priority ? item.priority === query.priority : true
    return matchKeyword && matchStatus && matchPriority
  })

  const start = (query.page - 1) * query.pageSize
  return {
    list: filtered.slice(start, start + query.pageSize),
    total: filtered.length
  }
}

export function getProjectDetail(id: number) {
  const project = projectList.find((item) => item.id === id)
  if (!project) return undefined

  return {
    project,
    tasks: taskList.filter((task) => task.projectId === id).slice(0, 12),
    members: projectMembers.filter((member) => member.projectId === id),
    logs: projectLogs.filter((log) => log.projectId === id)
  }
}

export function createProject(payload: ProjectCreatePayload) {
  projectId += 1
  const project: Project = { id: projectId, ...payload }
  projectList.unshift(project)
  return project
}

export function updateProject(payload: ProjectUpdatePayload) {
  const index = projectList.findIndex((item) => item.id === payload.id)
  if (index < 0) return undefined
  projectList[index] = { ...projectList[index], ...payload }
  return projectList[index]
}

export function deleteProjects(ids: number[]) {
  projectList = projectList.filter((item) => !ids.includes(item.id))
  return ids
}

export function getDashboardSnapshot() {
  return {
    projects: projectList,
    logs: projectLogs.slice(0, 8)
  }
}
