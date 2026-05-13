# Smart Project Dashboard

Vue 3 + TypeScript + Vite 企业级前端练习项目，定位是“项目管理后台 + 实时数据大屏”，用于覆盖 3-5 年前端开发常见能力点。

## 技术栈

- Vue 3 / Composition API
- TypeScript
- Vite
- Pinia
- Vue Router
- Element Plus
- Axios
- ESLint / Prettier
- Husky / lint-staged
- pnpm
- mock 数据
- 自实现虚拟列表

## 启动

```bash
pnpm install
pnpm dev
```

构建与检查：

```bash
pnpm build
pnpm lint
pnpm typecheck
```

登录账号：

- `admin / admin123`：访问全部页面
- `manager / manager123`：访问首页、项目、实时大屏、大数据列表
- `viewer / viewer123`：只访问首页和项目列表/详情

## 覆盖的前端能力

1. Vue3 组件开发
2. TypeScript 类型设计
3. Pinia 状态管理
4. Vue Router 权限路由
5. Axios 请求封装
6. 前端工程化
7. 性能优化
8. 大数据列表
9. 实时数据更新
10. 面试知识点演示

## 页面说明

- 登录页：表单校验、async/await 登录、token localStorage、登录失败提示。
- Dashboard：首页统计、最近操作、简易图表、图片懒加载示例。
- 项目列表：搜索、筛选、分页、新增、编辑、删除、批量删除、loading、空状态。
- 项目详情：动态路由参数、watch 路由变化、生命周期加载、Pinia 缓存复用。
- 权限管理：用户、角色、权限配置、动态菜单、动态路由规则展示。
- 实时数据大屏：模拟 WebSocket，每秒更新，shallowRef、markRaw、watchEffect、动画进度。
- 大数据列表：10000 条任务、虚拟列表、防抖搜索、排序、滚动加载效果。

## 知识点索引

| 知识点 | 文件 |
| --- | --- |
| axios 封装、Promise、mock adapter | `src/api/request.ts` |
| async/await 请求 | `src/stores/user.ts`, `src/composables/useRequest.ts` |
| interface/type/泛型 | `src/types/*.ts`, `src/components/AppTable.vue`, `src/components/VirtualList.vue` |
| extends/infer/类型体操 | `src/types/common.ts` |
| Partial/Pick/Omit/Record/ReturnType/Parameters | `src/types/common.ts`, `src/types/project.ts`, `src/views/Permission.vue` |
| declaration merging | `src/types/common.ts` |
| 原型链/闭包/this/event loop/宏任务/微任务 | `src/utils/eventLoopDemo.ts` |
| 深拷贝/浅拷贝 | `src/utils/clone.ts`, `src/views/ProjectList.vue` |
| 防抖/节流 | `src/composables/useDebounce.ts`, `src/composables/useThrottle.ts` |
| 高阶函数 | `src/views/ProjectList.vue` |
| Composition API/ref/reactive/computed/watch/watchEffect/生命周期 | `src/views/*.vue` |
| keep-alive | `src/layouts/BasicLayout.vue` |
| v-memo | `src/views/ProjectList.vue`, `src/views/BigDataList.vue` |
| shallowRef/markRaw | `src/views/RealtimeScreen.vue`, `src/views/BigDataList.vue` |
| 路由懒加载/路由拆包 | `src/router/routes.ts` |
| 动态路由/路由守卫 | `src/router/permission.ts` |
| 虚拟列表 | `src/components/VirtualList.vue`, `src/views/BigDataList.vue` |
| Element Plus 按需导入配置 | `vite.config.ts` |
| 环境变量 | `.env`, `.env.development`, `.env.production` |
| ESLint/Prettier/Husky/lint-staged | `eslint.config.js`, `.prettierrc`, `.husky/pre-commit`, `package.json` |

## 性能优化点

- 路由懒加载：页面组件使用 `() => import(...)`。
- 组件懒加载：路由页面级拆包，通用组件按需引用。
- 虚拟列表：只渲染可视区 DOM。
- 防抖搜索：减少输入触发的查询次数。
- 节流滚动：降低滚动事件处理频率。
- keep-alive：缓存 Dashboard、项目列表、大数据列表。
- v-memo：减少列表行重复更新。
- shallowRef：避免 10000 条列表和实时数据深层响应式转换。
- markRaw：第三方实例不进入响应式系统。
- 图片懒加载：Dashboard 中 `img loading="lazy"`。

## Tree Shaking / CDN / SSR 说明

Tree shaking 依赖 ES Module 静态结构，本项目业务模块均使用 `import/export`，Vite/Rollup 在生产构建时可移除未使用代码。Element Plus 通过 `unplugin-auto-import` 和 `unplugin-vue-components` 解析器实现按需导入，减少首包体积。

CDN 适合把 Vue、Element Plus 这类稳定依赖外置，降低业务包大小并利用浏览器缓存。真实项目可在 `vite.config.ts` 中通过 Rollup `external` + HTML 注入 CDN script 实现；练习项目默认不启用，避免本地启动依赖外网。

CSR 是浏览器下载 JS 后渲染页面，适合后台系统、权限强、SEO 要求低的场景。SSR 在服务端生成首屏 HTML，首屏和 SEO 更好，但会增加服务端部署、状态同步和水合复杂度。本项目是典型后台系统，因此采用 CSR。
