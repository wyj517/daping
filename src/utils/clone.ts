// 浅拷贝：只复制第一层，嵌套对象仍共享引用，适合表格查询参数等简单对象。
export function shallowClone<T extends object>(source: T): T {
  return { ...source }
}

// 深拷贝：递归复制对象/数组/Date，用于编辑弹窗避免直接修改表格原始数据。
export function deepClone<T>(source: T, cache = new WeakMap<object, unknown>()): T {
  if (source === null || typeof source !== 'object') return source
  if (source instanceof Date) return new Date(source.getTime()) as T
  if (cache.has(source)) return cache.get(source) as T

  const target = Array.isArray(source) ? [] : {}
  cache.set(source, target)

  Reflect.ownKeys(source).forEach((key) => {
    ;(target as Record<PropertyKey, unknown>)[key] = deepClone(
      (source as Record<PropertyKey, unknown>)[key],
      cache
    )
  })

  return target as T
}
