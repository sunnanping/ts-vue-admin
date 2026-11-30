# Vue Admin Template · Vue3+TS 重构

PanJiaChen/vue-admin-template 的 Vue 2 → Vue 3 全量重构版本。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Vue 3.5.46 + `<script setup lang="ts">` |
| 语言 | TypeScript 6 strict + `ignoreDeprecations: 6.0` |
| 构建 | Vite 8 + rolldown |
| UI | Element Plus 2.14.9 + **unplugin-vue-components 按需引入** |
| 状态 | Pinia 4 |
| 路由 | Vue Router 4 `createWebHashHistory` |
| HTTP | axios 拦截器 + X-Token + 50008/50012/50014 强制登出 |
| Mock | vite-plugin-mock（dev 启用） |
| 图标 | vite-plugin-svg-icons |
| 样式 | SCSS + @use 自动注入变量 |
| 代码规范 | ESLint flat config + Prettier |
| 生产 CDN | Vue/Pinia/Router/axios/js-cookie/nprogress 走 jsDelivr |

## 体积优化

```
Full  Element Plus import:  index.js 360 KB (gzip)  ← baseline
+ unplugin-vue-components :  index.js 143 KB (gzip)  -60%  ← 按需引入
+ CDN externals           :  index.js  77 KB (gzip)  -79%  ← Vue 等 6 个 runtime 走 CDN
```

## 快速开始

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 开发（http://localhost:9528）
npm run dev

# 生产构建（带 CDN externals + Element Plus 按需引入）
npm run build

# 本地预览构建产物
npm run preview

# 代码规范
npm run lint            # 检查
npm run lint:fix        # 自动修复
npm run format          # Prettier 格式化
npm run format:check    # 检查格式
```

### 登录

| 账号 | 密码 |
|---|---|
| admin | 任意（Mock 接受任何密码） |
| editor | 任意 |

## 目录结构

```
frontend/
├── index.html                   # Vite 入口（prod 构建自动注入 CDN）
├── vite.config.ts               # alias / svg / mock / CDN external / Element Plus resolver
├── eslint.config.js             # Flat config (JS + TS + Vue + Prettier)
├── .prettierrc.json
├── .editorconfig
├── tsconfig.app.json            # strict + paths + ignoreDeprecations: 6.0
├── mock/                        # vite-plugin-mock（user / table）
└── src/
    ├── main.ts App.vue permission.ts settings.ts
    ├── api/                     # user.ts, table.ts
    ├── assets/styles/           # variables / mixin / sidebar / element-plus / index
    ├── components/              # SvgIcon / Breadcrumb / Hamburger
    ├── icons/svg/               # 12 个 SVG（vite-plugin-svg-icons symbolId）
    ├── layout/                  # index.vue + Sidebar/** + Navbar + AppMain + useResize
    ├── router/index.ts          # constantRoutes 含 4 级 nested
    ├── stores/                  # Pinia defineStore: user / app / settings
    ├── utils/                   # auth / request / get-page-title / validate
    └── views/                   # login / dashboard / form / table / tree / nested / 404
```

## 视觉还原

完整对齐源项目 vue-admin-template 深蓝色主题：

| Token | 值 | 用途 |
|---|---|---|
| $menuBg | `#304156` | Sidebar 主背景 |
| $menuHover | `#263445` | 菜单 hover |
| $subMenuBg | `#1f2d3d` | 嵌套子菜单背景 |
| $subMenuHover | `#001528` | 子菜单 hover |
| $menuActiveText | `#409eff` | 激活项文字 |
| $sideBarWidth | `210px` → `54px` | 折叠 |

## CDN 策略

| 场景 | 行为 |
|---|---|
| `npm run dev` | 全部依赖走 node_modules，Mock 启用 |
| `npm run build` | 6 个 runtime 走 jsDelivr CDN，Element Plus 保持按需打包 |

rollupOptions.external：`['vue', 'vue-router', 'pinia', 'axios', 'js-cookie', 'nprogress']`

## 里程碑

| Commit | 交付 |
|---|---|
| `120c1bb` | 脚手架 + 登录闭环 + Mock + 全量页面占位 |
| `932784c` | Element Plus 按需引入（体积 -60%） |
| `2106535` | Sass deprecation 清除 + External Link 修复 |
| `3e1bac9` | 视觉主题完整还原（#304156 深蓝） |
| `e1edb17` | CDN externals（体积 -79% vs baseline） |

## 与源项目的技术映射

| Vue 2 源项目 | Vue 3 重构后 |
|---|---|
| Vuex 3 | Pinia 4 |
| Vue Router 3 | Vue Router 4 `createWebHashHistory` |
| Element UI | Element Plus 2.14.9 按需引入 |
| svg-sprite-loader | vite-plugin-svg-icons |
| Vue CLI 4 / Webpack | Vite 8 / rolldown |
| 全局 ElementPlus.use() | unplugin-vue-components 自动注册 |
| Mock.js | vite-plugin-mock |
| process.env | import.meta.env.VITE_ |

---

*重构于 2026-12-01 · 承接 PanJiaChen/vue-admin-template v4.4.0*
