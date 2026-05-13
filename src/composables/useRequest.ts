import type { ApiResponse } from '@/types/common'
import { ref } from 'vue'

// async/await 请求 hook：统一 loading/error/data 状态，体现 Promise 请求封装。
export function useRequest<T, P extends unknown[]>(
  service: (...args: P) => Promise<ApiResponse<T>>,
  immediateArgs?: P
) {
  const loading = ref(false)
  const error = ref<string>()
  const data = ref<T>()

  const run = async (...args: P) => {
    loading.value = true
    error.value = undefined
    try {
      const result = await service(...args)
      data.value = result.data
      return result.data
    } catch (err) {
      error.value = err instanceof Error ? err.message : '请求失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  if (immediateArgs) {
    void run(...immediateArgs)
  }

  return { loading, error, data, run }
}
