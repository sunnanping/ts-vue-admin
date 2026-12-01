# Vue Admin Template · 单元测试用例说明

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-单元测试用例说明 |
| 版本 | v1.0 |
| 编制日期 | 2026-12-01 |
| 承接文档 | UAT 测试报告 v1.0（同目录）；TypeScript 重构优势分析报告 v1.1 |
| 测试对象 | frontend/ v0.1.0（TS 类型链路改进 v1.1 + UAT 缺陷修复 + 本轮 2 个单测缺陷修复） |
| 用例规模 | 23 个测试文件 / 129 个用例 |
| 覆盖目标 | 可测逻辑层 statements / branches / functions / lines = 100/100/100/100 |
| 文档层级 | 02-project-devops/04-quality-assurance |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v1.0 | 首版：覆盖矩阵设计 + 23 文件 129 用例清单 + 覆盖范围裁剪说明 | vitest.config.ts + 测试文件源码 |

---

# 一、覆盖范围决策（先裁剪，再补齐）

## 1.1 纳入 100% 覆盖范围（全部业务逻辑层）

| 类别 | 文件 |
|------|------|
| stores | app.ts、user.ts、settings.ts |
| utils | auth.ts、validate.ts、request.ts、get-page-title.ts |
| api | user.ts、table.ts |
| router | index.ts（含全部懒加载函数） |
| composables | useResize.ts |
| 组件（含逻辑） | SvgIcon、Hamburger、Breadcrumb、Navbar、AppMain、Logo、SidebarItem、Sidebar/index、layout/index |
| 视图（含逻辑） | views/login/index.vue、views/login/rules.ts、views/table/index.vue |

## 1.2 显式排除（vitest.config.ts coverage.exclude，报告中说明理由）

| 文件 | 理由 |
|------|------|
| main.ts、permission.ts | 引导入口与全局路由守卫，由 UAT 浏览器端到端覆盖（见 UAT 测试报告 v1.0） |
| icons/index.ts | vite-plugin-svg-icons 构建期副作用模块（glob 触发器） |
| App.vue | 纯模板（仅 router-view） |
| views/{dashboard,form,tree,404,nested} | 纯静态模板/占位演示页，无分支逻辑，由 UAT 覆盖 |

## 1.3 覆盖率门禁

`vitest.config.ts` 中 `coverage.thresholds` 锁定 100/100/100/100，任何一项不达标 `npm run test:coverage` 退出码非 0，作为 CI 门禁。

# 二、用例清单（按模块）

## 2.1 utils 层（4 文件 / 21 用例）

| 测试文件 | 用例数 | 覆盖点 |
|----------|--------|--------|
| utils/auth.test.ts | 5 | token 读写删、cookie 键名、覆盖写 |
| utils/validate.test.ts | 5 | 合法/非法用户名、trim、空串 |
| utils/get-page-title.test.ts | 2 | 有/无页面标题拼接 |
| utils/request.test.ts | 11 | 请求拦截器（X-Token 有/无、错误处理）；响应拦截器（20000 直通、业务错误 ElMessage、message 缺省回退、50008/50012/50014 强制登出 confirm、取消 confirm 不清 token、网络错误）；`request<T>()` 类型化封装 |

## 2.2 stores 层（3 文件 / 16 用例）

| 测试文件 | 用例数 | 覆盖点 |
|----------|--------|--------|
| stores/app.test.ts | 9 | sidebar 初始态（cookie 恢复）、toggleSideBar、closeSideBar、toggleDevice |
| stores/user.test.ts | 6 | 初始态、login（trim 用户名）、getInfo、getInfo 失败、logout、resetToken |
| stores/settings.test.ts | 1 | 默认值透传自 src/settings.ts（本轮已改为 ref state） |

## 2.3 api 层（2 文件 / 4 用例）

| 测试文件 | 用例数 | 覆盖点 |
|----------|--------|--------|
| api/user.test.ts | 3 | login/getInfo/logout 请求配置（URL/method/参数） |
| api/table.test.ts | 1 | GET /table/list 分页参数 |

## 2.4 router（1 文件 / 10 用例）

覆盖：constantRoutes 结构、嵌套路由解析、深层菜单、catch-all 重定向 /404、默认 redirect、hash 导航 + scrollBehavior、hidden meta、外链子路由、**全部懒加载组件可加载**（递归调用 15 个 `() => import()`）、Layout 模块可加载。

## 2.5 layout 与组件（9 文件 / 48 用例）

| 测试文件 | 用例数 | 覆盖点 |
|----------|--------|--------|
| layout/index.test.ts | 7 | openSidebar/hideSidebar/withoutAnimation/mobile class、drawer-bg 显示与点击关闭、fixedHeader true/false |
| composables/useResize.test.ts | 5 | 桌面/移动宽度分支、document.hidden 跳过、resize 监听生效、卸载移除监听 |
| SidebarItem.test.ts | 24 | hidden 渲染、单子项折叠叶子、外链子项、title/icon 的 `\|\|` 全回退链、alwaysShow、多子项递归、可见子项过滤、resolvePath 四分支（外链 routePath / 外链 basePath / 绝对路径 / 相对拼接含尾斜杠归一）、空 path 子菜单、无 component 子项回退 |
| Sidebar/index.test.ts | 6 | sidebarLogo false/true 渲染、handleSelect 外链 window.open / 内部 push / 同路径跳过 / push rejection 吞掉 |
| Navbar.test.ts | 4 | 头像默认/自定义、汉堡 toggle、logout 携 redirect 跳转 |
| Breadcrumb/index.test.ts | 6 | matched 过滤（无 meta/无 title/noRedirect）、末项 span、中间项 router-link、外链 a 标签、空 path 回退 |
| Hamburger/index.test.ts | 1 | 点击 toggle + is-active class |
| SvgIcon/index.test.ts | 3 | class 组合、symbolId、aria-hidden |
| AppMain.test.ts、Logo.test.ts | 2 | RouterView 包装渲染、Logo 标题 |

## 2.6 视图层（3 文件 / 13 用例）

| 测试文件 | 用例数 | 覆盖点 |
|----------|--------|--------|
| views/login/index.test.ts | 10 | 默认表单值、密码可见性切换、成功登录链路、redirect query、校验失败静默、validate 返回 false、formRef 缺失早退、登录失败 error message、非 Error 回退文案、回车触发、**v-model 双向同步** |
| views/login/rules.test.ts | 3 | username validator 合法/非法、规则声明完整性 |
| views/table/index.test.ts | 2 | 挂载拉取列表绑定 data/total、分页 current-change 重取 |

# 三、用例设计方法

1. **分支矩阵法**：每个 `if` 取 true/false；每个 `||`/`?.` 逐条路径构造输入（SidebarItem 的 title/icon 回退链即由此发现缺口）
2. **拦截器驱动法**：mock axios 捕获拦截器 handler，以可替换 transport（`h.next`）注入不同后端响应，手动驱动 Promise 链
3. **渲染断言法**：el-* 组件用 defineComponent stub 渲染 `data-*` 属性，断言 DOM 而非实现
4. **异常路径必测**：每个 `.catch`、每个早退分支（`if (!formRef.value) return`）都必须有用例抵达
