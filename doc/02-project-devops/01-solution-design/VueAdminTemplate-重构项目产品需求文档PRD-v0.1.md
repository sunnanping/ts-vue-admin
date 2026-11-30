# Vue Admin Template · Vue3+TS 全量重构 产品需求文档（PRD）

| 项目 | 内容 |
|------|------|
| 文档名称 | Vue Admin Template 重构项目 产品需求文档 PRD |
| 版本 | v0.1 |
| 编制日期 | 2026-12-01 |
| 承接 BRD | BRD v0.1（同目录） |
| 技术栈 | Vue 3.5 + TypeScript 5 + Vite 6 + Element Plus 2.9 + Pinia 2 + Vue Router 4 |
| 包管理 | pnpm 9 |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v0.1 | 首版，功能规格 + 技术映射 | BRD v0.1 + 源项目扫描 |

---

# 一、技术架构总览

## 1.1 依赖清单

| 类别 | 库 | 版本 | 用途 |
|------|-----|------|------|
| 框架 | Vue | ^3.5.13 | 核心框架 |
| 语言 | TypeScript | ^5.6.0 | 类型安全 |
| 构建 | Vite | ^6.0.0 | 开发服务器 + 构建 |
| 路由 | Vue Router | ^4.4.0 | SPA 路由 |
| 状态 | Pinia | ^2.2.0 | Store 管理 |
| UI | Element Plus | ^2.9.0 | 组件库 |
| 图标 | @element-plus/icons-vue | ^2.3.0 | Element Plus 图标 |
| HTTP | axios | ^1.7.0 | 请求库 |
| Mock | vite-plugin-mock | ^3.0.0 | Mock Server |
| SVG | vite-plugin-svg-icons | ^2.0.1 | SVG Sprite |
| 样式 | sass | ^1.77.0 | SCSS 编译 |
| Cookie | js-cookie | ^3.0.5 | Token 持久化 |
| 进度 | nprogress | ^0.2.0 | 页面加载进度条 |
| 类型 | @types/js-cookie | ^3.0.6 | js-cookie 类型 |
| 类型 | @types/nprogress | ^0.2.3 | nprogress 类型 |
| Vue 工具 | @vitejs/plugin-vue | ^5.1.0 | Vite Vue 插件 |

## 1.2 目录结构

```
frontend/
├── index.html                    # Vite 入口 HTML
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── vite.config.ts
├── env.d.ts
├── .env.development
├── .env.production
├── public/
│   └── favicon.ico
└── src/
    ├── main.ts                   # 应用入口
    ├── App.vue                   # 根组件
    ├── permission.ts             # 路由守卫
    ├── settings.ts               # 全局设置
    ├── vite-env.d.ts
    ├── api/                      # API 层（从 src 根目录移）
    │   ├── user.ts
    │   └── table.ts
    ├── assets/
    │   ├── 404_images/
    │   └── styles/               # 全局 SCSS
    │       ├── index.scss
    │       ├── variables.scss
    │       ├── mixin.scss
    │       ├── sidebar.scss
    │       └── element-plus.scss
    ├── components/
    │   ├── Breadcrumb/
    │   ├── Hamburger/
    │   └── SvgIcon/
    ├── icons/
    │   ├── index.ts
    │   └── svg/                  # 所有 SVG 文件
    ├── layout/
    │   ├── index.vue
    │   ├── components/
    │   │   ├── Navbar.vue
    │   │   ├── Sidebar/
    │   │   │   ├── index.vue
    │   │   │   ├── Item.vue
    │   │   │   ├── SidebarItem.vue
    │   │   │   ├── Link.vue
    │   │   │   └── Logo.vue
    │   │   ├── AppMain.vue
    │   │   └── index.ts
    │   └── composables/
    │       └── useResize.ts
    ├── router/
    │   └── index.ts
    ├── stores/
    │   ├── index.ts
    │   ├── app.ts
    │   ├── settings.ts
    │   └── user.ts
    ├── utils/
    │   ├── auth.ts
    │   ├── request.ts
    │   ├── get-page-title.ts
    │   ├── validate.ts
    │   └── index.ts
    └── views/
        ├── login/index.vue
        ├── dashboard/index.vue
        ├── form/index.vue
        ├── table/index.vue
        ├── tree/index.vue
        ├── nested/
        │   ├── menu1/
        │   │   ├── index.vue
        │   │   ├── menu1-1/index.vue
        │   │   ├── menu1-2/index.vue
        │   │   ├── menu1-2/
        │   │   │   ├── menu1-2-1/index.vue
        │   │   │   └── menu1-2-2/index.vue
        │   │   └── menu1-3/index.vue
        │   └── menu2/index.vue
        └── 404.vue
```

---

# 二、产品能力与需求追溯

## 2.1 追溯矩阵

| PC | 能力名 | FR | BRD 源 | 承接 MOD | 状态 |
|----|--------|-----|--------|----------|------|
| PC-1 | Vite 项目脚手架 | FR-01 | BR-A01/A02/A03 | MOD-01 | 未拆解 |
| PC-2 | 路由系统 | FR-02 | BR-B01/B02 | MOD-02 | 未拆解 |
| PC-3 | 权限守卫 | FR-03 | BR-B03/B04/B05 | MOD-02 | 未拆解 |
| PC-4 | 布局框架 | FR-04 | BR-C01~C06 | MOD-03 | 未拆解 |
| PC-5 | Pinia Store | FR-05 | BR-D01~D04 | MOD-04 | 未拆解 |
| PC-6 | HTTP 层 | FR-06 | BR-E01~E04 | MOD-05 | 未拆解 |
| PC-7 | Element Plus 集成 | FR-07 | BR-F01/F02 | MOD-06 | 未拆解 |
| PC-8 | SVG 图标系统 | FR-08 | BR-G01/G02 | MOD-07 | 未拆解 |
| PC-9 | 样式体系 | FR-09 | BR-H01/H02 | MOD-08 | 未拆解 |
| PC-10 | 工具函数 | FR-10 | BR-I01~I03 | MOD-09 | 未拆解 |
| PC-11 | Login 页面 | FR-11 | BR-J01 | MOD-10 | 未拆解 |
| PC-12 | Dashboard | FR-12 | BR-J02 | MOD-10 | 未拆解 |
| PC-13 | Form 页面 | FR-13 | BR-J03 | MOD-10 | 未拆解 |
| PC-14 | Table 页面 | FR-14 | BR-J04 | MOD-10 | 未拆解 |
| PC-15 | Tree 页面 | FR-15 | BR-J05 | MOD-10 | 未拆解 |
| PC-16 | Nested 菜单 | FR-16 | BR-J06 | MOD-10 | 未拆解 |
| PC-17 | External Link | FR-17 | BR-J07 | MOD-10 | 未拆解 |
| PC-18 | 404 页面 | FR-18 | BR-J08 | MOD-10 | 未拆解 |

## 2.2 NFR 映射

| NFR | 要求 | 承接 PC |
|-----|------|---------|
| NFR-01 冷启动 ≤ 2s | Vite dev 服务器 HMR | PC-1 |
| NFR-02 gzip ≤ 300KB | element-plus 按需引入 | PC-7 |
| NFR-03 TS strict | 全量 .ts + strict 模式 | PC-1 全局 |
| NFR-04 浏览器支持 | Vue 3 浏览器基线 | PC-1 全局 |

---

# 三、产品能力详情

## PC-1 Vite 项目脚手架

- **主归属 FR**: FR-01（BR-A01/A02/A03）
- **用户故事**: 作为开发者，我希望克隆项目后直接 `pnpm install && pnpm dev` 即可启动
- **技术方案**:
  - `pnpm create vite@latest . -- --template vue-ts` 生成基础脚手架
  - 安装 Element Plus、Pinia、Vue Router、axios、js-cookie、nprogress、vite-plugin-mock、vite-plugin-svg-icons、sass
  - 配置 vite.config.ts（resolve alias、svg 插件、mock 插件、scss 全局变量）
  - 配置 tsconfig.json（strict、baseUrl、paths）
  - 配置 .env.development / .env.production（VITE_BASE_API）
- **验收标准**:
  1. `pnpm dev` 启动后访问 http://localhost:5173 显示 Element Plus Button
  2. `pnpm build` 无 TypeScript 错误
  3. HMR 修改 .vue 文件实时刷新

## PC-2 路由系统

- **主归属 FR**: FR-02（BR-B01/B02）
- **技术方案**:
  ```typescript
  // src/router/index.ts
  import { createRouter, createWebHashHistory } from 'vue-router'
  import type { RouteRecordRaw } from 'vue-router'
  import Layout from '@/layout/index.vue'

  export const constantRoutes: RouteRecordRaw[] = [
    { path: '/login', component: () => import('@/views/login/index.vue'), meta: { hidden: true } },
    { path: '/404', component: () => import('@/views/404.vue'), meta: { hidden: true } },
    {
      path: '/',
      component: Layout,
      redirect: '/dashboard',
      children: [{
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: 'Dashboard', icon: 'dashboard' }
      }]
    },
    // ... 其余路由与源项目结构一致
    { path: '/:pathMatch(.*)*', redirect: '/404', meta: { hidden: true } }
  ]

  const router = createRouter({
    history: createWebHashHistory(),
    scrollBehavior: () => ({ top: 0 }),
    routes: constantRoutes
  })

  export function resetRouter() {
    const newRouter = createRouter({ history: createWebHashHistory(), routes: constantRoutes })
    router.matcher = newRouter.matcher
  }

  export default router
  ```
- **验收标准**: 所有源项目路由可访问

## PC-3 权限守卫

- **主归属 FR**: FR-03（BR-B03/B04/B05）
- **技术方案**:
  - `src/permission.ts` 路由前置守卫保留源项目逻辑
  - 白名单 `['/login']`
  - 有 Token → 检查 user.name → 无则 dispatch('user/getInfo')
  - 请求拦截器中 axios code ≠ 20000 处理不变
  - 50008/50012/50014 → MessageBox.confirm → resetToken → location.reload()
  - `document.title = getPageTitle(to.meta.title)` 动态标题
  - NProgress 进度条 start/done
- **验收标准**: 无 Token 访问受保护页面 → 自动跳 /login；Token 过期 → 弹窗

## PC-4 布局框架

- **主归属 FR**: FR-04（BR-C01~C06）
- **技术方案**:
  - Layout 保留原三栏结构 + `<script setup lang="ts">`
  - Sidebar: 折叠/展开、Cookie 持久化、Logo（按 settings.sidebarLogo）
  - Navbar: Hamburger（toggleSidebar）、Breadcrumb（递归渲染）、头像（logout 下拉）
  - AppMain: `<router-view v-slot="{ Component }"><keep-alive><component :is="Component" /></keep-alive></router-view>`
  - 移动端: `useResize` composable 监听 innerWidth < 992 → toggleDevice('mobile')
  - Sidebar 组件拆分保持 `Item.vue / SidebarItem.vue / Link.vue / Logo.vue`
- **验收标准**: 桌面/移动端 Layout 渲染一致；Sidebar 折叠动画流畅

## PC-5 Pinia Store

- **主归属 FR**: FR-05（BR-D01~D04）
- **技术方案**:
  ```typescript
  // src/stores/user.ts
  import { defineStore } from 'pinia'
  import { ref } from 'vue'
  import { login as apiLogin, logout as apiLogout, getInfo as apiGetInfo } from '@/api/user'
  import { getToken, setToken, removeToken } from '@/utils/auth'

  export const useUserStore = defineStore('user', () => {
    const token = ref<string>(getToken() || '')
    const name = ref<string>('')
    const avatar = ref<string>('')

    async function login(userInfo: { username: string; password: string }) {
      const res = await apiLogin({ username: userInfo.username.trim(), password: userInfo.password })
      token.value = res.data.token
      setToken(res.data.token)
    }
    async function getInfo() { /* ... */ }
    async function logout() { /* ... */ }
    function resetToken() { /* ... */ }

    return { token, name, avatar, login, getInfo, logout, resetToken }
  })
  ```
  - app store: `sidebar.opened` / `sidebar.withoutAnimation` / `device`
  - settings store: `fixedHeader` / `sidebarLogo`（从 `src/settings.ts` 读取）
- **验收标准**: 所有 action 行为与源项目一致

## PC-6 HTTP 层

- **主归属 FR**: FR-06（BR-E01~E04）
- **技术方案**:
  ```typescript
  // src/utils/request.ts
  import axios, { type AxiosInstance } from 'axios'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { useUserStore } from '@/stores/user'
  import { getToken } from '@/utils/auth'

  const service: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_API as string,
    timeout: 5000
  })

  service.interceptors.request.use(config => {
    const token = getToken()
    if (token) config.headers['X-Token'] = token
    return config
  })

  service.interceptors.response.use(
    response => {
      const res = response.data as { code: number; data: unknown; message?: string }
      if (res.code !== 20000) {
        ElMessage({ message: res.message || 'Error', type: 'error', duration: 5000 })
        if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
          ElMessageBox.confirm('You have been logged out...', 'Confirm logout', {
            confirmButtonText: 'Re-Login', cancelButtonText: 'Cancel', type: 'warning'
          }).then(async () => {
            const userStore = useUserStore()
            await userStore.resetToken()
            location.reload()
          })
        }
        return Promise.reject(new Error(res.message || 'Error'))
      }
      return res as unknown as typeof response
    },
    error => {
      ElMessage({ message: error.message, type: 'error', duration: 5000 })
      return Promise.reject(error)
    }
  )

  export default service
  ```
- **验收标准**: Mock 数据可正确返回，错误处理一致

## PC-7 Element Plus 集成

- **主归属 FR**: FR-07（BR-F01/F02）
- **技术方案**:
  ```typescript
  // main.ts 全量引入（项目小，无需按需）
  import ElementPlus from 'element-plus'
  import 'element-plus/dist/index.css'
  import zhCn from 'element-plus/es/locale/lang/zh-cn'
  app.use(ElementPlus, { locale: zhCn })
  ```
  - 迁移 `src/styles/element-ui.scss` → `src/assets/styles/element-plus.scss`（需重写 Element Plus 版本覆盖）
- **验收标准**: el-* 组件全部正常渲染、主题覆盖生效

## PC-8 SVG 图标系统

- **主归属 FR**: FR-08（BR-G01/G02）
- **技术方案**:
  ```typescript
  // vite.config.ts
  import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
  plugins: [
    vue(),
    createSvgIconsPlugin({
      iconDirs: [resolve(__dirname, 'src/icons/svg')],
      symbolId: 'icon-[name]'
    })
  ]
  ```
  - SvgIcon 组件: `<svg><use :xlink:href="symbolId" /></svg>`
  - main.ts: `import '@/icons'`（遍历 require.context 改为 ESM import.meta.glob）
- **验收标准**: `<svg-icon icon-class="dashboard" />` 渲染出对应 SVG

## PC-9 样式体系

- **主归属 FR**: FR-09（BR-H01/H02）
- **技术方案**:
  - `src/assets/styles/variables.scss`: SCSS 变量迁移（$sideBarWidth 等）
  - `src/assets/styles/mixin.scss`: clearfix、scrollbar 等 mixin 保留
  - `src/assets/styles/index.scss`: 全局样式入口
  - `vite.config.ts` 配置 `css.preprocessorOptions.scss.additionalData` 自动注入 variables.scss
- **验收标准**: 全局样式一致

## PC-10 工具函数

- **主归属 FR**: FR-10（BR-I01~I03）
- **技术方案**: 全部迁移为 `.ts` 文件，添加类型标注

## PC-11 ~ PC-18 视图页面

所有视图页统一迁移模式：
1. `<template>` 结构照搬 Element Plus API 改造（el-form / el-button / el-table / el-tree 等）
2. `<script setup lang="ts">` 替代 Options API
3. SCSS `<style lang="scss" scoped>` 保留
4. 使用 TypeScript 类型定义

---

# 四、数据契约

| 文件 | 业务含义 | 关键类型 | 关联 PC |
|------|----------|----------|---------|
| src/stores/user.ts | 用户状态 | `UserState { token, name, avatar }` | PC-5, PC-11 |
| src/stores/app.ts | 应用状态 | `AppState { sidebar, device }` | PC-4, PC-5 |
| src/stores/settings.ts | 设置状态 | `SettingsState { fixedHeader, sidebarLogo }` | PC-4, PC-5 |
| src/utils/auth.ts | Cookie 封装 | `TokenKey = 'vue_admin_template_token'` | PC-5, PC-6 |
| api/user.ts | 用户接口 | `login / logout / getInfo` → Mock | PC-6, PC-11 |
| api/table.ts | 表格接口 | `list` → Mock | PC-6, PC-14 |

---

# 五、开发启动任务清单

## MS-0 脚手架就绪

| # | 任务 | 产出 |
|---|------|------|
| 1 | pnpm create vite@6 生成 vue-ts 模板 | 基础项目 |
| 2 | 安装全部依赖（Element Plus, Pinia, Vue Router, axios, js-cookie, nprogress, vite-plugin-mock, vite-plugin-svg-icons, sass） | package.json |
| 3 | 配置 vite.config.ts（alias / svg / mock / scss 注入 / server port 9528） | vite.config.ts |
| 4 | 配置 tsconfig.json（strict / paths / baseUrl） | tsconfig.json |
| 5 | 配置 .env.development / .env.production | env 文件 |
| 6 | main.ts 注册 Element Plus + Pinia + Vue Router | main.ts |
| 7 | App.vue 最小占位 | App.vue |
| 8 | `pnpm dev` + `pnpm build` 验证 | 通过 |

## MS-1 核心框架 + 登录

| # | 任务 | 产出 |
|---|------|------|
| 1 | src/utils/auth.ts | Cookie 工具 |
| 2 | src/utils/request.ts | axios 封装 |
| 3 | src/utils/get-page-title.ts | 标题工具 |
| 4 | src/utils/validate.ts | 校验工具 |
| 5 | src/api/user.ts + src/api/table.ts | API 层 |
| 6 | src/stores/{user,app,settings}.ts | Pinia Store |
| 7 | mock/ 目录（user.js, table.js, index.ts） | Mock Server |
| 8 | src/icons/svg/ 迁移 + vite-plugin-svg-icons | SVG 系统 |
| 9 | src/components/SvgIcon | 组件 |
| 10 | src/router/index.ts | 路由 |
| 11 | src/permission.ts | 守卫 |
| 12 | src/assets/styles/*.scss | 样式迁移 |
| 13 | src/layout/ 全套（Sidebar/Navbar/AppMain/Breadcrumb/Hamburger） | 布局 |
| 14 | src/views/login/index.vue | 登录页 |
| 15 | 登录闭环验证 | 通过 |

## MS-2 全功能页面

| # | 任务 | 产出 |
|---|------|------|
| 1 | Dashboard | 首页 |
| 2 | Form | 表单示例 |
| 3 | Table | 表格示例（Mock 数据） |
| 4 | Tree | 树示例 |
| 5 | Nested 多级菜单 | 嵌套路由 |
| 6 | External Link | 外链 |
| 7 | 404 | 通配路由 |

## MS-3 优化与验收

| # | 任务 | 产出 |
|---|------|------|
| 1 | 构建产物分析 + CDN 优化 | 构建报告 |
| 2 | 代码风格统一 + eslint（可选） | lint config |
| 3 | 文档回填（ADR / 系统级拆解 / 验收报告） | doc 回填 |
| 4 | 与源项目视觉对比验收 | 截图对比 |

---

*PRD v0.1 · 2026-12-01 · 承接 BRD v0.1*
