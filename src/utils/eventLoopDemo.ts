// 原型链示例：对象通过 prototype 复用方法，面试中常用于解释 JS 继承模型。
export function prototypeChainDemo() {
  function Person(this: { name: string }, name: string) {
    this.name = name
  }
  Person.prototype.say = function () {
    return `hi ${this.name}`
  }
  const user = new (Person as unknown as new (name: string) => { name: string; say(): string })(
    'Alice'
  )
  return user.say()
}

// 闭包示例：内部函数持有外层变量，常用于缓存、私有状态和防抖节流。
export function createCounter(initial = 0) {
  let count = initial
  return () => {
    count += 1
    return count
  }
}

// this 指向示例：箭头函数捕获外层 this，普通函数由调用方式决定。
export function thisBindingDemo() {
  const obj = {
    name: 'dashboard',
    normal() {
      return this.name
    },
    arrow: () => 'arrow-this-is-lexical'
  }
  return [obj.normal(), obj.arrow()]
}

// Promise 封装：把定时器异步操作包装成 Promise，便于 async/await 使用。
export function delay(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms))
}

// event loop 示例：Promise.then 是微任务，setTimeout 是宏任务。
export async function eventLoopDemo() {
  const logs: string[] = []
  logs.push('sync')
  setTimeout(() => logs.push('macro task: setTimeout'), 0)
  Promise.resolve().then(() => logs.push('micro task: promise.then'))
  await delay(0)
  return logs
}
