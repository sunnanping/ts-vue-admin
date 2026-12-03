# TS Vue Admin · Vue3+TS 全量重构 业务需求文档（BRD）

| 项目 | 内容 |
|------|------|
| 文档名称 | TS Vue Admin 重构项目业务需求 BRD |
| 版本 | v0.2 |
| 编制日期 | 2026-12-03 |
| 源项目 | PanJiaChen/vue-admin-template v4.4.0（Vue 2） |
| 目标技术栈 | Vue 3.5 + TypeScript 6 + Vite 8 + Element Plus 2.14 + Pinia 4 + Vue Router 4 |
| 目标路径 | `D:\project\trae\ui\vue-admin-template`（前端工程在 `frontend/`） |
| 原始路径 | `D:\project\ui\vue\study\vue-admin-template` |
| 包管理器 | npm（`frontend/package-lock.json`） |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v0.1 | 首版，需求基线 | 源项目全量扫描 |
| 2026-12-03 | v0.2 | 修正元信息：源项目名 ts-vue-admin→vue-admin-template、目标/原始路径、包管理器 pnpm→npm、技术栈版本号对齐 `package.json` 实测；G3 增补实测值 | 文档元信息核查（对照 frontend/package.json 与实际目录） |

---

## 1. 业务背景与战略目标

### 1.1 业务背景

ts-vue-admin 是国内最广泛使用的 Vue 后台管理模板之一（GitHub 24.5k+ Stars），作为 vue-element-admin 的精简版，被大量企业内部系统和 SaaS 产品作为起点。但该项目当前基于 Vue 2 + Vue CLI（Webpack），已停止活跃维护，无法享受 Vue 3 Composition API、Script Setup、Vite HMR 等现代化生态红利。

### 1.2 战略目标

| 编号 | 目标 | 度量口径 | 目标值 |
|------|------|----------|--------|
| G1 | 完整功能等价 | 源项目所有可访问页面、交互、API Mock 全部可运行 | 100% 功能覆盖 |
| G2 | 技术栈升级 | Vue 3.5 + TS + Vite 6 + Element Plus + Pinia | 无 Vue 2 依赖残留 |
| G3 | 构建性能提升 | 冷启动时间、构建时间对比源项目 | 目标：冷启动 ≤ 2s，构建 ≤ 15s；2026-12-03 实测：`vite build` 16.7s，dev ready 约 44s（Windows 冷启动，含 vite-plugin-mock 依赖扫描，二次启动显著下降） |
| G4 | 开发体验提升 | TypeScript 全链路类型安全 | 源码 `.ts` / `<script setup lang="ts">` 覆盖率 100% |

### 1.3 非目标（明确不做）

| 编号 | 不做什么 | 为什么不做 |
|------|----------|------------|
| NG1 | 引入新的业务功能模块 | 本项目是模板重构，聚焦技术栈升级 |
| NG2 | 替换 Element Plus 为其他 UI 库 | Element Plus 是 Element UI 的 Vue 3 官方继承者，保持品牌一致性 |
| NG3 | 实现后端服务 | Mock 数据维持前端内置即可 |

---

## 2. 用户与场景

### 2.1 用户画像

| 编号 | 角色 | 核心诉求 | 技术背景 |
|------|------|----------|----------|
| U1 | 前端架构师 | 可维护的模板、清晰的代码分层、类型安全 | 高 |
| U2 | 业务前端开发者 | 开箱即用、示例丰富、组件可复用 | 中 |
| U3 | 技术管理者 | 构建速度、体积控制、可升级性 | 中高 |

### 2.2 典型场景

| 编号 | 角色 | 触发点 | 主路径 | 结束标志 |
|------|------|--------|--------|----------|
| S1 | U1 | 创建新项目 | 克隆模板 → `npm install` → `npm run dev` → 访问 localhost:9528 | 登录页/Dashboard 正常渲染 |
| S2 | U2 | 新增业务页面 | 在 views 下新建 Vue 文件 → 在 router 注册 → 自动出现在 Sidebar | 页面在菜单可导航、浏览器可访问 |
| S3 | U1 | 配置 API 地址 | 修改 `.env.development` VITE_BASE_API → 重新 dev | 请求正确路由到后端 |
| S4 | U2 | 用户登录 | 打开 /login → 输入 admin / 111111 → 点击登录 | Token 写入 Cookie、跳转 / |

---

## 3. 业务能力模型

### 3.1 能力域划分

| 能力域 | 编号 | 说明 |
|--------|------|------|
| 应用启动与入口 | A | main.ts / App.vue / 全局注册 |
| 路由与权限 | B | Router 配置 + Permission Guard + 白名单 |
| 布局框架 | C | Sidebar + Navbar + AppMain + Resize |
| 状态管理 | D | Pinia Store（user / app / settings） |
| HTTP 层 | E | axios 实例 + 拦截器 + Mock Server |
| UI 组件库 | F | Element Plus 按需引入 + 主题覆盖 |
| 图标系统 | G | SVG Sprite Loader + SvgIcon 组件 |
| 样式体系 | H | SCSS + 全局变量 + Mixin |
| 工具函数 | I | auth / request / get-page-title / validate |
| 视图页面 | J | Login / Dashboard / Form / Table / Tree / Nested / 404 |

### 3.2 组件展开

| 组件 | 对应域 | 源项目文件 | 技术栈映射 |
|------|--------|-----------|------------|
| 入口文件 | A | `src/main.js` | `src/main.ts` + `App.vue` script setup |
| 路由守卫 | B | `src/permission.js` | `src/permission.ts` + `pinia-plugin-permission` 概念保持 |
| 路由表 | B | `src/router/index.js` | `src/router/index.ts` + Vue Router 4 createRouter |
| Sidebar | C | `src/layout/components/Sidebar/*.vue` | `<script setup lang="ts">` |
| Navbar | C | `src/layout/components/Navbar.vue` | 同上 |
| AppMain | C | `src/layout/components/AppMain.vue` | 同上 |
| Layout | C | `src/layout/index.vue` | 同上 + useResize composable |
| User Store | D | `src/store/modules/user.js` | `src/stores/user.ts` defineStore |
| App Store | D | `src/store/modules/app.js` | `src/stores/app.ts` |
| Settings Store | D | `src/store/modules/settings.js` | `src/stores/settings.ts` |
| HTTP 请求 | E | `src/utils/request.js` | `src/utils/request.ts` + TypeScript interceptors |
| Mock Server | E | `mock/mock-server.js` + `mock/*.js` | Vite Plugin Mock |
| Element Plus | F | `main.js` 中 ElementUI.use() | `ElementPlus` + `@element-plus/icons-vue` |
| SVG Icon | G | `src/icons/*` + `SvgIcon` 组件 | `vite-plugin-svg-icons` |
| 全局样式 | H | `src/styles/*.scss` | 迁移到 `src/assets/styles/` |
| auth 工具 | I | `src/utils/auth.js` | `src/utils/auth.ts` |
| get-page-title | I | `src/utils/get-page-title.js` | `src/utils/get-page-title.ts` |
| validate 工具 | I | `src/utils/validate.js` | `src/utils/validate.ts` |
| Login 页面 | J | `src/views/login/index.vue` | `<script setup lang="ts">` + Element Plus Form |
| Dashboard | J | `src/views/dashboard/index.vue` | 同上 |
| Form 页面 | J | `src/views/form/index.vue` | 同上 |
| Table 页面 | J | `src/views/table/index.vue` | 同上 |
| Tree 页面 | J | `src/views/tree/index.vue` | 同上 |
| Nested 菜单 | J | `src/views/nested/**/*.vue` | 同上 |
| 404 页面 | J | `src/views/404.vue` | 同上 |
| Breadcrumb | 公共组件 | `src/components/Breadcrumb/index.vue` | `<script setup lang="ts">` |
| Hamburger | 公共组件 | `src/components/Hamburger/index.vue` | 同上 |
| SvgIcon | 公共组件 | `src/components/SvgIcon/index.vue` | 同上 |

---

## 4. 需求清单

### 4.1 需求编号规则

- `BR-<域字母><两位序号>` 业务需求
- `FR-<N>` 功能需求（PRD 层）

### 4.2 各域需求

#### A · 应用启动与入口

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-A01 | 使用 Vite 作为构建工具，替代 Vue CLI/Webpack | Must | `npm run dev` 启动成功、HMR 可用 |
| BR-A02 | main.ts 作为应用入口，通过 createApp 挂载 Vue 实例 | Must | 入口文件为 .ts、使用 Vue 3 官方 API |
| BR-A03 | 全局注册 Element Plus 与 SVG Icon | Must | 无需手动 import 即可使用 el-* 和 svg-icon |

#### B · 路由与权限

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-B01 | 使用 Vue Router 4 的 createRouter + createWebHashHistory | Must | hash 模式与源项目行为一致 |
| BR-B02 | 常量路由 constantRoutes 与源项目结构一致 | Must | Login / 404 / Dashboard / Example / Form / Nested / External Link 全部存在 |
| BR-B03 | beforeEach 守卫实现 Token 检查与用户信息获取 | Must | 白名单放行、有 Token 无 Info 时拉取、失败跳 /login |
| BR-B04 | 支持 Token 过期强制登出流程 | Must | 收到 50008/50012/50014 时弹窗确认后清除并 reload |
| BR-B05 | 动态页面标题（document.title 随 meta.title 切换） | Should | 路由切换时浏览器标签标题正确更新 |

#### C · 布局框架

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-C01 | Layout 三栏布局（Sidebar + Navbar + AppMain） | Must | 与源项目布局结构像素级一致 |
| BR-C02 | Sidebar 折叠/展开动画 + Cookie 持久化 | Must | 状态切换流畅、刷新后保持 |
| BR-C03 | 移动端自适应（screen < 992px 时 drawer 模式） | Should | 浏览器 DevTools 移动端模拟可正常使用 |
| BR-C04 | Navbar 包含 Hamburger + Breadcrumb + 头像 | Must | 面包屑随路由正确渲染 |
| BR-C05 | AppMain 配合 keep-alive 实现页面缓存 | Should | 切换 Tab 后返回 Dashboard 保留状态 |
| BR-C06 | fixedHeader 可配置 | Could | settings 中 fixedHeader: true 时导航栏固定 |

#### D · 状态管理

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-D01 | 使用 Pinia 替代 Vuex，拆分 user / app / settings | Must | 三个 store 与源项目功能等价 |
| BR-D02 | user store：token / name / avatar + login / getInfo / logout / resetToken | Must | 所有 action/mutation 行为迁移完成 |
| BR-D03 | app store：sidebar 状态 + device | Must | toggleSideBar / closeSideBar / toggleDevice |
| BR-D04 | settings store：fixedHeader / sidebarLogo 可配置 | Should | 与源项目 settings.js 行为一致 |

#### E · HTTP 层

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-E01 | axios 实例 + request interceptor 注入 X-Token | Must | 每个请求自动携带 Token |
| BR-E02 | response interceptor 处理业务 code ≠ 20000 | Must | 错误提示、Token 过期强制登出 |
| BR-E03 | Mock Server 替代 | Must | `npm run dev` 时 Mock 数据自动注入 |
| BR-E04 | 环境变量 VITE_BASE_API 区分开发/生产 | Must | `.env.development` / `.env.production` 可独立配置 |

#### F · UI 组件库

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-F01 | Element Plus 按需引入 | Should | 构建产物仅包含使用到的组件 |
| BR-F02 | Element Plus 主题覆盖与源项目视觉一致 | Must | SCSS 变量迁移 |

#### G · 图标系统

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-G01 | vite-plugin-svg-icons 替代 svg-sprite-loader | Must | SvgIcon 组件可通过 icon-class 渲染 SVG |
| BR-G02 | 源项目所有 SVG 资源迁移 | Must | dashboard / example / eye / form / link / nested / password / table / tree / user 全部可用 |

#### H · 样式体系

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-H01 | global scss 迁移 + variables/mixin 保持可用 | Must | 全局样式一致 |
| BR-H02 | element-ui.scss 覆盖迁移到 Element Plus 版本 | Must | Element Plus 视觉与源项目一致 |

#### I · 工具函数

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-I01 | auth.ts：Token 的 get/set/remove | Must | Cookie 读写封装 |
| BR-I02 | get-page-title.ts：title 拼接 | Must | `TS Vue Admin - ${route.meta.title}` |
| BR-I03 | validate.ts：validUsername | Should | 用户名正则校验 |

#### J · 视图页面

| ID | 需求 | 优先级 | 验收标准 |
|----|------|--------|----------|
| BR-J01 | Login 页面完整迁移 | Must | 表单校验 + 登录流程 + 密码可见切换 |
| BR-J02 | Dashboard 页面 | Must | 空占位页面可访问 |
| BR-J03 | Form 页面 | Must | Element Plus 表单示例 |
| BR-J04 | Table 页面 | Must | Element Plus 表格 + Mock 数据 |
| BR-J05 | Tree 页面 | Must | Element Plus 树形控件 |
| BR-J06 | Nested 多级菜单 | Must | 4 层嵌套菜单结构一致 |
| BR-J07 | External Link | Must | 跳转外链 |
| BR-J08 | 404 页面 | Must | 通配符 * 路由捕获 |

### 4.3 非功能需求（NFR）

| NFR | 要求 | 适用域 |
|-----|------|--------|
| NFR-01 | 冷启动时间 ≤ 2s | 全局 |
| NFR-02 | 构建产物 gzip ≤ 300KB | 全局 |
| NFR-03 | TypeScript strict 模式编译无 error | 全局 |
| NFR-04 | 浏览器支持 Chrome ≥ 90 / Firefox ≥ 90 / Edge ≥ 90 | 全局 |

### 4.4 需求统计

| 域 | Must | Should | Could | 合计 |
|----|------|--------|-------|------|
| A 入口 | 3 | 0 | 0 | 3 |
| B 路由权限 | 4 | 1 | 0 | 5 |
| C 布局 | 4 | 2 | 1 | 7 |
| D 状态 | 3 | 1 | 0 | 4 |
| E HTTP | 4 | 0 | 0 | 4 |
| F UI | 1 | 1 | 0 | 2 |
| G 图标 | 2 | 0 | 0 | 2 |
| H 样式 | 2 | 0 | 0 | 2 |
| I 工具 | 3 | 0 | 0 | 3 |
| J 视图 | 8 | 0 | 0 | 8 |
| **合计** | **34** | **5** | **1** | **40** |

---

## 5. 里程碑

### MS-0 项目骨架就绪（本次交付）

**目标**：Vite + Vue 3 + TS + Element Plus + Pinia 项目可启动

| 交付物 | 验收标准 |
|--------|----------|
| Vite 脚手架 | `npm run dev` 启动无 error，显示空白页 + Header |
| Element Plus 注册 | `<el-button>` 渲染正常 |
| Pinia Store | 空 Store 可定义、可在组件中 useStore |
| 基础路由 | `/login` 可访问 |
| TypeScript 配置 | `npm run build` 无类型错误 |

**退出标准**：冷启动 ≤ 3s、`npm run build` 产物可访问

### MS-1 核心框架 + 登录闭环

**目标**：登录 → 获取用户信息 → 跳转首页

| 交付物 | 验收标准 |
|--------|----------|
| Login 页面 | admin / 111111 可登录 |
| User Store | Token 写入 Cookie |
| Permission Guard | Token 检查、白名单、过期处理 |
| Sidebar + Navbar + AppMain | Layout 三栏渲染 |
| Mock Server | Mock 数据可用 |

**退出标准**：完整登录流程走通

### MS-2 全功能页面

**目标**：所有示例页面可访问、Mock 数据正确渲染

### MS-3 优化与验收

**目标**：构建优化、代码规范、文档回填

---

*BRD v0.1 · 2026-12-01 · 承接源项目 ts-vue-admin v4.4.0 全量功能*
