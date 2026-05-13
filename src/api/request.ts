import axios, {
  type AxiosAdapter,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig
} from 'axios'
import { ElMessage } from 'element-plus'
import { loginByPassword, permissions, roleOptions, users } from '@/mock/userMock'
import {
  createProject,
  deleteProjects,
  getDashboardSnapshot,
  getProjectDetail,
  queryProjects,
  taskList,
  updateProject
} from '@/mock/projectMock'
import type { ApiResponse } from '@/types/common'
import type { LoginPayload } from '@/types/user'
import type { ProjectCreatePayload, ProjectQuery, ProjectUpdatePayload } from '@/types/project'

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 8000
})

function ok<T>(data: T, config: InternalAxiosRequestConfig): AxiosResponse<ApiResponse<T>> {
  return {
    data: { code: 0, message: 'success', data },
    status: 200,
    statusText: 'OK',
    headers: {},
    config
  }
}

function fail<T>(message: string, config: InternalAxiosRequestConfig): AxiosResponse<ApiResponse<T>> {
  return {
    data: { code: 1, message, data: undefined as T },
    status: 200,
    statusText: 'OK',
    headers: {},
    config
  }
}

function readBody<T>(data: unknown): T {
  if (typeof data === 'string') return JSON.parse(data) as T
  return data as T
}

const mockAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => window.setTimeout(resolve, 260))

  const url = config.url ?? ''
  const method = (config.method ?? 'get').toLowerCase()

  if (url === '/login' && method === 'post') {
    const result = loginByPassword(readBody<LoginPayload>(config.data))
    return result ? ok(result, config) : fail('用户名或密码错误', config)
  }

  if (url === '/user/profile') {
    const token = String(config.headers.Authorization ?? '')
    const role = token.includes('manager') ? 'manager' : token.includes('viewer') ? 'viewer' : 'admin'
    return ok(users.find((item) => item.role === role), config)
  }

  if (url === '/permissions') return ok({ users, permissions, roleOptions }, config)
  if (url === '/dashboard') return ok(getDashboardSnapshot(), config)
  if (url === '/tasks') return ok(taskList, config)

  if (url === '/projects' && method === 'get') {
    return ok(queryProjects((config.params ?? {}) as ProjectQuery), config)
  }

  if (url === '/projects' && method === 'post') {
    return ok(createProject(readBody<ProjectCreatePayload>(config.data)), config)
  }

  if (url === '/projects' && method === 'put') {
    const result = updateProject(readBody<ProjectUpdatePayload>(config.data))
    return result ? ok(result, config) : fail('项目不存在', config)
  }

  if (url === '/projects' && method === 'delete') {
    return ok(deleteProjects(readBody<{ ids: number[] }>(config.data).ids), config)
  }

  const detailMatch = url.match(/^\/projects\/(\d+)$/)
  if (detailMatch) {
    const detail = getProjectDetail(Number(detailMatch[1]))
    return detail ? ok(detail, config) : fail('项目不存在', config)
  }

  return fail('mock 接口不存在', config)
}

if (import.meta.env.VITE_USE_MOCK === 'true') {
  service.defaults.adapter = mockAdapter
}

service.interceptors.request.use((config) => {
  const token = localStorage.getItem('SMART_DASHBOARD_TOKEN')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

service.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body.code !== 0) {
      ElMessage.error(body.message)
      return Promise.reject(new Error(body.message))
    }
    return body
  },
  (error) => {
    ElMessage.error(error.message || '网络异常')
    return Promise.reject(error)
  }
)

export function request<T>(config: AxiosRequestConfig) {
  return service.request<unknown, ApiResponse<T>>(config)
}
