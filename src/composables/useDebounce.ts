// 防抖：高频输入结束后再执行，减少搜索接口请求和重复渲染。
export function useDebounce<Args extends unknown[]>(fn: (...args: Args) => void, delay = 300) {
  let timer: number | undefined

  return (...args: Args) => {
    if (timer) window.clearTimeout(timer)
    timer = window.setTimeout(() => fn(...args), delay)
  }
}
