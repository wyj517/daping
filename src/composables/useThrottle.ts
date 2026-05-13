// 节流：固定时间窗口内最多执行一次，适合滚动和实时大屏高频刷新。
export function useThrottle<Args extends unknown[]>(fn: (...args: Args) => void, delay = 200) {
  let last = 0
  let timer: number | undefined

  return (...args: Args) => {
    const now = Date.now()
    const remain = delay - (now - last)

    if (remain <= 0) {
      last = now
      fn(...args)
      return
    }

    if (!timer) {
      timer = window.setTimeout(() => {
        last = Date.now()
        timer = undefined
        fn(...args)
      }, remain)
    }
  }
}
