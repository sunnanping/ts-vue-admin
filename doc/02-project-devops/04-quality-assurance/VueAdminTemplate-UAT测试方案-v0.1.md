# Vue Admin Template · UAT 测试方案

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-UAT测试方案 |
| 版本 | v0.1 |
| 编制日期 | 2026-12-01 |
| 承接文档 | TS 重构优势分析报告 v1.1（02-solution-implementation） |
| 测试对象 | frontend/ v0.1.0（含 TS 类型链路改进 v1.1 交付物） |
| 测试类型 | 技术验收测试（UAT）· 浏览器端到端链路自动化 |
| 文档层级 | 02-project-devops/04-quality-assurance |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v0.1 | 首版，8 条 UAT 用例 + 自动化执行方案 + 退出标准 | TS 改进 v1.1 交付物 + 模板核心功能清单 |

---

# 一、测试目标

对 TS 泛型化改造（v1.1）后的前端应用执行浏览器端到端验收，验证核心功能链路在类型链路重构后**运行时行为无回归**，达到可交付标准。

# 二、测试环境

| 项 | 值 |
|----|-----|
| 应用 | Vite dev server（`npm run dev`，端口 9528） |
| Mock | vite-plugin-mock（`/dev-api/*` 模拟接口） |
| 浏览器 | Chromium（Playwright headless） |
| 测试账号 | admin / 111111（Super Admin）、editor / 123456（Normal Editor） |
| 自动化 | Python Playwright 同步 API + with_server.py 服务生命周期管理 |

# 三、UAT 用例清单

| 用例 ID | 用例名称 | 前置条件 | 验证点 | 优先级 |
|---------|---------|---------|--------|--------|
| UAT-01 | 登录页渲染 | 未登录访问 / | 页面标题、用户名/密码输入框、登录按钮可见 | P0 |
| UAT-02 | 登录成功流程 | UAT-01 | 输入 admin/111111 提交 → 提示 Login successful → 跳转 /#/dashboard | P0 |
| UAT-03 | Dashboard 渲染 | 已登录 | dashboard 页面正常渲染（含侧边栏 + 面包屑 + hamburger） | P0 |
| UAT-04 | Table 页数据加载 | 已登录 | 点击 Example → Table 菜单 → 表格渲染出 10 行数据、分页总数 100（**泛型 request 链路核心验证**） | P0 |
| UAT-05 | 分页交互 | UAT-04 | 点击第 2 页 → 表格刷新仍为 10 行数据 | P1 |
| UAT-06 | 路由守卫重定向 | 登出后访问 /#/dashboard | 重定向至 /#/login?redirect=/dashboard | P0 |
| UAT-07 | 404 兜底路由 | 已登录访问 /#/nonexistent | 渲染 404 页面 | P1 |
| UAT-08 | 登出流程 | 已登录 | 点击退出 → 返回登录页 | P0 |
| UAT-09 | 控制台无错误 | 全链路执行过程 | 关键页面（login/dashboard/table/404）console 无 error 级日志 | P0 |

# 四、自动化执行方案

1. 以 `with_server.py` 托管 dev server 生命周期（启动 → 端口就绪探测 → 执行 → 清理）；
2. Playwright headless Chromium 按用例顺序执行，每步显式等待 `networkidle` 后断言；
3. 全程监听 console 与 pageerror，收集错误清单用于 UAT-09 判定；
4. 关键页面截图留证（login / dashboard / table / 404）。

# 五、失败处理与重跑策略

- 任一 P0 用例失败 → 定位根因 → 修复 → 全量重跑（不接受单用例重跑）；
- P1 用例失败 → 同样修复重跑，但允许单独复验失败项后全量回归一次；
- 控制台 error 需逐条归因：Mock 数据问题 / 组件告警 / 真实缺陷。

# 六、退出标准

1. P0 用例 100% 通过；
2. P1 用例 100% 通过（允许修复后复验）；
3. console 无未归因 error；
4. 产出 UAT 测试报告（本目录）并附截图证据。
