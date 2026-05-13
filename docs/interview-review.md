# Smart Project Dashboard 面试复盘

## 项目介绍话术

这是一个 Vue3 + TypeScript + Vite 的项目管理后台，包含登录鉴权、权限路由、项目 CRUD、项目详情、实时数据大屏和 10000 条虚拟列表。项目重点不是业务复杂度，而是把企业后台常见技术点串成完整闭环：请求封装、状态管理、路由权限、表格表单、性能优化和工程化规范。

## 常见面试题与回答

### 1. 登录权限怎么做的？

登录页调用封装后的 axios mock 接口，成功后把 token 存到 localStorage，并把用户信息存到 Pinia。路由守卫会判断 token，没有 token 跳登录；有 token 但没有用户信息时先拉取 profile，再根据角色动态注册路由。

对应文件：`src/views/Login.vue`, `src/stores/user.ts`, `src/router/permission.ts`

### 2. 动态路由和动态菜单怎么关联？

路由表里每个业务路由都配置 `meta.roles`。登录后用当前角色过滤 `appRoutes`，通过 `router.addRoute('Layout', route)` 动态挂载；菜单也基于同一份路由表过滤，所以路由权限和菜单权限保持一致。

对应文件：`src/router/routes.ts`, `src/router/permission.ts`, `src/layouts/BasicLayout.vue`

### 3. 项目列表为什么需要深拷贝？

编辑弹窗不能直接绑定表格行对象，否则用户还没点击确认，表格数据就会被 v-model 改掉。这里用 `deepClone` 创建草稿，提交成功后再调用更新接口。查询参数只需要复制第一层，因此使用 `shallowClone`。

对应文件：`src/utils/clone.ts`, `src/views/ProjectList.vue`

### 4. 大数据列表如何避免卡顿？

10000 条数据不直接全部渲染，只根据滚动位置计算 start/end，只把可视区加 buffer 的数据渲染到 DOM。滚动事件使用节流，搜索使用防抖，原始任务列表用 `shallowRef` 避免深层响应式转换。

对应文件：`src/components/VirtualList.vue`, `src/views/BigDataList.vue`

### 5. 实时大屏如何处理高频更新？

用 setInterval 模拟 WebSocket 每秒推送。数据更新先进入 Promise 微任务，再用 requestAnimationFrame 合并到下一帧渲染。第三方 socket 实例用 `markRaw`，项目数组用 `shallowRef`，避免无意义响应式开销。

对应文件：`src/views/RealtimeScreen.vue`

### 6. Pinia 在项目里承担什么职责？

用户 store 管登录态和用户信息，项目 store 管列表、详情缓存和 CRUD，Dashboard store 管首页统计数据。页面只负责交互和展示，跨页面复用的数据放到 store。

对应文件：`src/stores/*.ts`

### 7. TypeScript 体现在哪里？

业务实体使用 interface/type 建模；新增和更新项目使用 `Omit`、`Partial`、`Pick` 组合类型；角色权限使用 `Record`；通用类型里有 `infer` 提取 Promise 和数组元素类型，也通过 declaration merging 扩展了 Vue Router 的 `RouteMeta`。

对应文件：`src/types/*.ts`

### 8. axios 封装做了什么？

统一 baseURL、timeout、请求拦截器注入 token、响应拦截器处理业务错误。练习项目没有真实后端，所以通过 axios adapter 接入本地 mock，但页面调用方式与真实接口一致。

对应文件：`src/api/request.ts`

### 9. keep-alive 和 v-memo 各解决什么问题？

keep-alive 缓存页面实例，返回列表时保留查询状态和滚动上下文。v-memo 用在列表行，当依赖值没有变化时跳过子树更新，适合稳定行结构的大列表。

对应文件：`src/layouts/BasicLayout.vue`, `src/views/ProjectList.vue`, `src/views/BigDataList.vue`

### 10. 工程化配置有哪些？

Vite 负责开发和构建；ESLint 做代码质量检查；Prettier 统一格式；Husky + lint-staged 在提交前只处理变更文件；Element Plus 通过自动导入插件按需加载。

对应文件：`vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.husky/pre-commit`, `package.json`

## 可继续扩展的方向

- 接入真实后端和 refresh token。
- 使用 ECharts 替换简易 CSS 图表。
- 增加单元测试和组件测试。
- 增加 RBAC 权限编辑后的路由重置和重新登录流程。
- 增加错误边界、请求取消和全局异常上报。
