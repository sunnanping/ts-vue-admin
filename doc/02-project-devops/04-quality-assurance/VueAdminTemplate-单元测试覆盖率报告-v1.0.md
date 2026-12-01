# Vue Admin Template · 单元测试覆盖率报告

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-单元测试覆盖率报告 |
| 版本 | v1.0 |
| 编制日期 | 2026-12-01 |
| 承接文档 | 单元测试用例说明 v1.0（同目录） |
| 测试对象 | frontend/ v0.1.0（含本轮 2 个单测驱动缺陷修复） |
| 测试结论 | **129/129 用例全部通过；覆盖率 statements/branches/functions/lines = 100/100/100/100（exit 0）** |
| 文档层级 | 02-project-devops/04-quality-assurance |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v1.0 | 首版：基线 16.84% → 100% 全指标达标，2 个真实缺陷发现与修复闭环 | vitest --coverage 执行记录 + 修复 diff |

---

# 一、测试结论

| 项 | 结果 |
|----|------|
| 用例通过率 | **129/129 = 100%**（23 个测试文件全绿） |
| 覆盖率 | **statements 100% / branches 100% / functions 100% / lines 100%**（thresholds 门禁锁定，exit 0） |
| 发现缺陷 | **2 个真实产品缺陷（均已修复并回归验证）**，1 处死代码清理，1 处可测性重构 |
| 回归门禁 | eslint 0 errors、vue-tsc strict 0 错误、vite build 成功 |
| 执行方式 | 全自动化（`npm run test:coverage` 单命令，无人工介入） |

# 二、测试环境与工具链

| 项 | 值 |
|----|-----|
| 测试框架 | Vitest 5.1.2 + @vue/test-utils 2.6 + @pinia/testing 2.0 |
| 环境 | jsdom，`pool: 'vmThreads'` + `fileParallelism: false` |
| 覆盖率 | @vitest/coverage-istanbul（provider 选型见经验总结 §5），reporter: text/html/lcov |
| 执行命令 | `npm run test:coverage` |
| 全量耗时 | 约 60-80s（基线阶段 v8+forks 曾达 950s，优化见经验总结 §3） |

# 三、覆盖率提升轨迹

| 阶段 | Stmts | Branch | Funcs | Lines | 说明 |
|------|-------|--------|-------|-------|------|
| 基线（改前） | 16.84% | 5.33% | 15.38% | 18.77% | 仅 5 个测试文件 28 用例 |
| 逻辑层补齐后 | 93.45% | 92.56% | 85.71% | 93.14% | v8 provider |
| 分支回退链补齐后 | 99.27% | 98.64% | 98.09% | 99.19% | istanbul provider |
| **最终** | **100%** | **100%** | **100%** | **100%** | 129 用例全绿 |

最终逐文件覆盖率（coverage/html/index.html 可视化核查）：

| 模块 | 文件 | Stmts/Branch/Funcs/Lines |
|------|------|--------------------------|
| api | table.ts、user.ts | 100 × 4 |
| utils | auth、validate、request、get-page-title | 100 × 4 |
| stores | app、user、settings | 100 × 4 |
| router | index.ts（含 15 个懒加载函数） | 100 × 4 |
| layout | index.vue、AppMain、Navbar、Logo、SidebarItem、Sidebar/index、useResize | 100 × 4 |
| components | SvgIcon、Hamburger、Breadcrumb | 100 × 4 |
| views | login/index.vue、login/rules.ts、table/index.vue | 100 × 4 |

# 四、发现并修复的缺陷（闭环记录）

## 缺陷-1：强制登出 confirm 取消产生未处理 Promise rejection（request.ts）

- **发现方式**：单测模拟 `ElMessageBox.confirm` 返回 reject（用户点 Cancel），vitest 捕获到 unhandled rejection——生产代码 `.then()` 后无 `.catch`
- **影响**：用户在"重新登录"弹窗点取消，控制台产生 Uncaught (in promise)，可能触发全局错误上报误报
- **修复**：`[src/utils/request.ts](file:///D:/project/trae/ui/vue-admin-template/frontend/src/utils/request.ts)` confirm 链尾追加 `.catch(() => undefined)`（与 Sidebar handleSelect 的 push catch 模式一致）
- **回归**：对应 4 个用例（50008/50012/50014 + 取消场景）通过，全量重跑无 unhandled error

## 缺陷-2：settings store 普通值 state 导致 sidebarLogo 永不生效（stores/settings.ts）

- **发现方式**：为覆盖 `v-if="sidebarLogo"` true 分支，赋值 `settingsStore.sidebarLogo = true` 后挂载，logo 容器仍未渲染；探针证实 store 值已是 true，但模板经 `storeToRefs` 拿到的引用不更新
- **根因**：Pinia setup store 以**普通值**（非 `ref`）返回 state——值不进入响应式 state，`storeToRefs()` 解构结果不是响应式 ref，模板永远读到初始值
- **影响**：`sidebarLogo: true` 配置下侧边栏 Logo 永远不渲染（layout 的 fixedHeader 因直接读 proxy 恰好正常，掩盖了问题）
- **修复**：`[src/stores/settings.ts](file:///D:/project/trae/ui/vue-admin-template/frontend/src/stores/settings.ts)` 三个 state 全部改为 `ref()` 返回
- **回归**：sidebarLogo true/false 双分支用例通过；settings store 全量用例通过

## 附带清理

- **Breadcrumb isLink 死分支删除**：`if (!path) return false` 在模板调用点已被 `item.path &&` 短路，分支不可达——覆盖率强制暴露后确认并移除
- **loginRules 提取**：登录校验规则从 SFC 闭包提取至 `views/login/rules.ts` 独立模块（validator 原先永远无法被单测执行），并补 3 个直接单测

# 五、质量门禁回归

| 门禁 | 命令 | 结果 |
|------|------|------|
| 单测+覆盖率 | `npm run test:coverage` | 129/129 通过，100×4，exit 0 |
| 代码规范 | `npm run lint` | 0 errors（7 warnings 均为基线遗留，< max-warnings 20） |
| 类型检查 | `npm run build`（vue-tsc -b） | strict 模式 0 错误 |
| 构建 | `npm run build`（vite build） | 成功 |

# 六、遗留事项

| 项 | 说明 |
|----|------|
| git 提交 | 本轮改动（18 个新增测试文件 + 3 个源码修复 + 配置/文档）待用户确认后提交 |
| CI 集成 | 建议将 `npm run test:coverage` 纳入流水线，thresholds 已锁定 100% 作为合并门禁 |
| UAT 回归 | 缺陷-1/2 涉及运行时行为，建议下轮 UAT 抽样回归 sidebar Logo 开关场景 |
