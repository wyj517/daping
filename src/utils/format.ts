import type { ProjectPriority, ProjectStatus } from '@/types/project'

export const statusText: Record<ProjectStatus, string> = {
  pending: '待启动',
  running: '进行中',
  done: '已完成',
  risk: '有风险'
}

export const priorityText: Record<ProjectPriority, string> = {
  low: '低',
  medium: '中',
  high: '高'
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

export function statusType(status: ProjectStatus): 'info' | 'primary' | 'success' | 'danger' {
  const typeMap: Record<ProjectStatus, 'info' | 'primary' | 'success' | 'danger'> = {
    pending: 'info',
    running: 'primary',
    done: 'success',
    risk: 'danger'
  }
  return typeMap[status]
}
