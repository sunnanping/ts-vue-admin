# Vue Admin Template · UAT 测试报告

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-UAT测试报告 |
| 版本 | v1.0 |
| 编制日期 | 2026-12-01 |
| 承接文档 | UAT 测试方案 v0.1（同目录） |
| 测试对象 | frontend/ v0.1.0（TS 类型链路改进 v1.1 + UAT 缺陷修复） |
| 测试结论 | **9/9 用例全部通过（exit 0）** |
| 文档层级 | 02-project-devops/04-quality-assurance |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v1.0 | 首版，9 条用例自动化执行全部通过，记录 2 个真实缺陷的发现与修复闭环 | Playwright 自动化执行记录 + 修复 diff |

---

# 一、测试结论

| 项 | 结果 |
|----|------|
| 用例通过率 | 9/9 = 100%（P0 7/7，P1 2/2） |
| 发现缺陷 | 2 个真实产品缺陷（均已修复并回归验证） |
| console 错误 | 0 条未归因 error |
| 执行方式 | 全自动化（Playwright headless Chromium + dev server 生命周期托管），无人工介入 |
| 交付判定 | **通过 UAT 退出标准，可交付** |

# 二、测试环境

| 项 | 值 |
|----|-----|
| 应用 | Vite dev server 9528（vite-plugin-mock 提供接口模拟） |
| 浏览器 | Playwright Chromium headless，viewport 1440×900 |
| 账号 | admin / 111111 |
| 执行器 | Python Playwright 同步 API，用例顺序执行 + console/pageerror 全程监听 |

# 三、用例执行结果

| 用例 ID | 用例名称 | 优先级 | 结果 | 证据 |
|---------|---------|--------|------|------|
| UAT-01 | 登录页渲染 | P0 | PASS | login.png |
| UAT-06 | 路由守卫重定向（未登录 → /login?redirect=/dashboard） | P0 | PASS | — |
| UAT-02 | 登录成功流程（admin → #/dashboard） | P0 | PASS | — |
| UAT-03 | Dashboard 渲染（navbar/sidebar/app-main/title） | P0 | PASS | dashboard.png |
| UAT-04 | Table 页数据加载（菜单导航 + 10 行数据 + 分页组件） | P0 | PASS | table.png |
| UAT-05 | 分页交互（第 2 页 → 10 行，active=2） | P1 | PASS | — |
| UAT-07 | 404 兜底路由（/#/nonexistent → #/404） | P1 | PASS | 404.png |
| UAT-08 | 登出流程（dropdown → Log Out → 返回登录页） | P0 | PASS | — |
| UAT-09 | 控制台无错误（全链路 console/pageerror 监听） | P0 | PASS | 执行日志 |

# 四、缺陷记录与修复闭环

UAT 共发现 **2 个真实产品缺陷**，均为自动化执行暴露、人工测试难以后第一轮发现的深链路问题：

## DEF-01 侧边栏嵌套路由导航 404（严重）

- **现象**：点击 Example → Table 菜单，路由被重定向至 404，无法进入 Table 页。
- **根因链**（两个叠加缺陷）：
  1. [Sidebar/index.vue](file:///D:/project/trae/ui/vue-admin-template/frontend/src/layout/components/Sidebar/index.vue) 的 `handleSelect` 仅处理外链 `window.open`，内部路由分支缺失，点击菜单无任何导航；
  2. 补上 `router.push(index)` 后仍 404：[SidebarItem.vue](file:///D:/project/trae/ui/vue-admin-template/frontend/src/layout/components/Sidebar/SidebarItem.vue) 菜单 `index` 使用路由相对 path（`table` 而非 `/example/table`），`push('table')` 从 `/dashboard` 相对解析为 `/table` → 匹配 catchall → 404。重构时丢失了原版模板的 `basePath` 路径解析链。
- **修复**：`handleSelect` 补内部路由 `router.push`；`SidebarItem` 增加 `basePath` prop 与 `resolvePath` 拼接（递归传递 `resolvePath(item.path)`），恢复原版 `path.resolve` 语义，深层嵌套（menu1-2-1 等）全链路正确。
- **诊断方法**：对比"直接 URL 访问成功 vs 菜单点击 404"二分定位到导航层；DOM 实测 el-menu-item 行为。

## DEF-02 Mock 分页参数字符串拼接致 90 行脏数据（中）

- **现象**：点击第 2 页后表格渲染 90 行（预期 10 行），active 状态正确。
- **根因**：[mock/table.ts](file:///D:/project/trae/ui/vue-admin-template/frontend/mock/table.ts) 未转换 URL query 的字符串类型：`start + limit` 中 `limit="10"` 触发字符串拼接（`10 + "10" = "1010"`），`slice(10, 1010)` 返回 90 条；第 1 页因 `0 + "10" = "010"` → 10 碰巧正常，属于典型隐蔽型类型缺陷。
- **修复**：`Number(query.page) || 1`、`Number(query.limit) || 10` 显式数值转换。
- **价值**：恰好验证了 TS 类型改进之外，mock 层同样需要类型纪律；该缺陷在 TS strict 下（query 声明为 number）依然存在，因为运行时数据类型不受编译期约束——**外部输入边界必须运行时校验**。

## ENV-01 执行环境问题（非产品缺陷）

- with_server.py 在 Windows 下仅杀 npm.cmd 不杀 vite 子进程树，产生端口残留进程；vite 配置未设 `strictPort`，端口被占时静默换端口，导致后续测试连到失联旧 server（`ERR_CONNECTION_REFUSED` 假象）。
- Vite 8 冷启动 ready 耗时 59s（svg-icons 插件首次加载占比高），超过 helper 默认 30s 启动探测与 Playwright 默认 30s 导航超时。
- **对策**：改为手动管理 dev server 生命周期（启动 → TCP 就绪探测 → 测试 → 进程树终止 `/T /F`），导航超时加大至 180s。已沉淀至跨项目 skill（见报告第八章）。

# 五、缺陷修复后回归门禁

| 门禁 | 结果 |
|------|------|
| ESLint | 0 错误 0 警告 |
| Vitest 单测 | 5 文件 28/28 通过 |
| vue-tsc strict + 生产构建 | 通过，主产物 143.99KB gzip（基线 143.88KB，无回归） |

补充记录：DEF-01 修复过程中引入的 `isExternal` 类型谓词（`path is string`）在参数本为 string 的调用点触发 TS else 分支 never 收窄（TS2339），vue-tsc 构建门禁拦截后已恢复 boolean 签名——验证了"UAT 通过后仍必须跑完整回归门禁"的流程必要性。

# 六、退出标准核对

| 标准 | 结果 |
|------|------|
| P0 用例 100% 通过 | ✓ 7/7 |
| P1 用例 100% 通过 | ✓ 2/2 |
| console 无未归因 error | ✓ 0 条 |
| UAT 报告 + 截图证据 | ✓ 本文档 + Temp 截图目录 |

# 七、遗留建议

1. **vite 增加 `strictPort: true`**：端口被占时快速失败而非静默换端口，消除多实例环境混乱（建议单独提交）。
2. **Sidebar 导航建议补充单测**：`resolvePath` 为纯函数，适合补充 `/example/table`、深层嵌套、外链三类用例至 `resolvePath` 单测。
3. **mock query 边界**：其余 mock 接口如有数值 query 参数应同步检查类型转换（当前 user.ts 无数值参数，安全）。

# 八、经验沉淀

本次 UAT 的执行方案、环境坑位与缺陷诊断模式已沉淀为跨项目 skill：`c:\Users\HW\.trae-cn\skills\web-frontend-uat\`（浏览器端到端 UAT 自动化），可在后续任何前端项目 UAT 中直接复用。
