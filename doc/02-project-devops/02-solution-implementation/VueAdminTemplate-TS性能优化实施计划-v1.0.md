# Vue Admin Template · TS 性能优化实施计划

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-TS性能优化实施计划 |
| 版本 | v1.1 |
| 编制日期 | 2026-12-01 |
| 方案依据 | 《TS性能优化思路与方案-v1.0》（doc/_archive/） |
| 交付方式 | 持续交付：每项改动独立验证，实施结果回填本文档 |
| 文档层级 | 02-project-devops/02-solution-implementation |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v1.0 | 首版：P0 检查/构建解耦实施完成 + P1/P2 待办路线 | 基线实测 + package.json diff |
| 2026-12-01 | v1.1 | P1 全部完成（CI tsbuildinfo 缓存 + 步骤对齐新 scripts）；P2 完成（extendedDiagnostics 基线 + trace 重构评估：不触发） | vue-tsc --extendedDiagnostics + ci.yml diff |
| 2026-12-01 | v1.2 | SFC 转换开销优化专项：skipTemplateCodegen 对照实验完成，**证伪优化空间**（仅 -4.6%），不采纳；修正 v1.1 归因，结论与数据见 §七 | 干净环境对照实测 |

---

# 一、基线与诊断（2026-12-01 实测）

| 检查项 | 现状 | 评估 |
|--------|------|------|
| `vue-tsc -b` 冷跑 | 70.2s | 与 vite build 串行阻塞交付 |
| `vite build` | 116.3s | 小项目偏慢（依赖链 transform），可接受 |
| build 脚本 | `vue-tsc -b && vite build` 串行 ≈186s | **P0 优化点** |
| skipLibCheck | ✅ true | 达标 |
| isolatedModules | ✅ true | 达标（esbuild 转译安全） |
| Project References | ✅ app + node 双配置 | 结构达标 |
| enum / namespace 运行时负担 | 无（全部字面量联合 + as const） | 达标 |
| 重递归类型 / 深层 Template Literal | 无 | 达标 |

**结论**：类型层与运行时层已达标（TS 重构 v1.1 的收益），性能瓶颈集中在**构建流水线的检查/构建串行耦合**。

# 二、实施项

## P0 检查/构建解耦（本轮实施 ✅）

| # | 动作 | 状态 |
|---|------|------|
| 1 | `build` / `build:prod` / `build:stage` / `preview:mock` 移除 `vue-tsc -b`，纯 vite 构建 | ✅ |
| 2 | 新增 `type-check` 脚本（`vue-tsc -b`），作为独立类型门禁 | ✅ |
| 3 | 新增 `gate` 聚合门禁脚本：type-check + lint + test:coverage，CI/合并前一条命令 | ✅ |
| 4 | 实测解耦收益并回填（见 §三） | ✅ |

## P1 增量缓存验证（✅ v1.1 完成）

| # | 动作 | 状态 |
|---|------|------|
| 1 | 验证 `vue-tsc -b` 二次跑命中 `.tsbuildinfo` 增量的耗时 | ✅ 热跑 61.9s（冷 70.2s，-12%，增量收益弱，单项目拆分粒度不足） |
| 2 | CI 缓存 `frontend/tsconfig.*.tsbuildinfo` 与 node_modules | ✅ ci.yml 增加 actions/cache 步骤（node_modules 缓存 setup-node 原有）；CI 步骤同步对齐 `type-check` / `test:coverage` 新 scripts，过期注释（28 tests）修正 |

## P2 类型层诊断（✅ v1.1 完成，结论：不触发 trace 重构）

| # | 动作 | 状态 |
|---|------|------|
| 1 | `vue-tsc --extendedDiagnostics` 记录基线 | ✅ 见 §五 |
| 2 | 超 10 万行或 checkTime > 30s 时评估 trace 重构 | ✅ 源码约 1 万行、checkTime 13.01s < 30s → **不触发** |

# 三、实施结果（P0 回填）

## 3.1 脚本变更（package.json）

| 脚本 | 变更前 | 变更后 |
|------|--------|--------|
| `build` | `vue-tsc -b && vite build` | `vite build` |
| `build:prod` | `vue-tsc -b && vite build --mode production` | `vite build --mode production` |
| `build:stage` | `vue-tsc -b && vite build --mode staging` | `vite build --mode staging` |
| `preview:mock` | `vue-tsc -b && vite build --mode preview && vite preview --mode preview` | `vite build --mode preview && vite preview --mode preview` |
| `type-check` | 无 | `vue-tsc -b`（新增，独立类型门禁） |
| `gate` | 无 | `type-check && lint && test:coverage`（新增，聚合门禁） |

## 3.2 实测收益（2026-12-01）

| 指标 | 变更前 | 变更后 | 收益 |
|------|--------|--------|------|
| 单次构建交付耗时 | ≈186s（70.2s 检查 + 116.3s 构建 串行） | ≈90.6s（纯 vite build） | **-51%** |
| 类型检查定位 | 藏在 build 里，失败阻塞产物 | `type-check` 独立门禁（冷 70.2s / 热 61.9s） | 职责清晰、可缓存可并行 |
| 开发迭代 | 改一行等全量检查 | 即改即构建，检查按需跑 | 体验提升 |

> 备注：`vue-tsc -b` 热跑（tsbuildinfo 命中）61.9s，较冷跑 70.2s 仅 -12%——增量收益弱，归因于单项目无子项目拆分粒度，P1 阶段按需评估。

## 3.3 回归验证（2026-12-01 实跑）

| 门禁 | 结果 |
|------|------|
| `npm run type-check`（vue-tsc strict 全量） | ✅ 0 错误（70.2s 冷 / 61.9s 热） |
| `npm run build`（纯 vite） | ✅ 构建成功，90.6s，产物正常 |
| `npm run gate` 聚合门禁 | ✅ exit 0：type-check 0 错误 + lint 0 errors（7 warnings 均为基线遗留）+ test:coverage 129/129、100%×4 |

# 四、风险与约束

| 风险 | 缓解 |
|------|------|
| 构建产物不再含类型把关 | `gate` 脚本聚合 type-check；CI/合并前强制 `npm run gate` |
| 团队习惯 `npm run build` 附带检查 | 文档明示：build=交付产物，gate=质量门禁，语义分离 |
| isolatedModules 限制（const enum 等） | 项目已达标，新增代码评审注意 |

# 五、P2 类型层诊断基线（2026-12-01，`vue-tsc -p tsconfig.app.json --extendedDiagnostics`）

| 指标 | 数值 | 评估 |
|------|------|------|
| Files | 1529 | 多为 node_modules .d.ts（skipLibCheck 仅跳过检查，仍需解析） |
| Identifiers / Symbols | 29.4 万 / 29.5 万 | 正常 |
| Types | 41,379 | 正常（重类型计算项目常见 10 万+） |
| Instantiations | 185,087 | 正常，无泛型风暴 |
| Parse / Bind / Check time | 7.63s / 5.47s / **13.01s** | **Check time 13s << 30s 阈值** |
| 总计 | 48.27s（-p 直跑） | ~~差值 ≈ 20s+ 为 SFC 转换开销~~ → v1.2 实验证伪，修正归因见 §七 |

**结论**：类型层无热点，源码约 1 万行远低于 10 万行触发线，**无需 generateTrace 重构**。后续优化方向若要再提速，应针对 vue-tsc 的 SFC 转换开销（如按需检查、IDE 内诊断），而非类型结构本身。

**复查触发条件**（写入下次迭代）：新增代码使 checkTime > 30s，或 Instantiations 翻倍（> 40 万）时重跑本诊断。

# 六、CI 增量缓存说明（P1.2 实施细节）

`.github/workflows/ci.yml` 变更：

| 项 | 变更 |
|----|------|
| tsbuildinfo 缓存 | 新增 `actions/cache@v4`，path `frontend/tsconfig.*.tsbuildinfo`，key 含 tsconfig 哈希 + sha，restore-keys 逐级回退 |
| 步骤对齐 | `npx vue-tsc -b` → `npm run type-check`；`npm run test` → `npm run test:coverage`（覆盖率门禁随 CI 生效） |
| 注释修正 | "28 tests" → "129 tests, 100% thresholds" |
| node_modules 缓存 | `setup-node@v4` 的 `cache: npm` 原有，保持 |

# 七、vue-tsc/Volar SFC 转换开销优化专项（v1.2，实验结论：证伪）

## 7.1 背景与假设

v1.1 曾推断"-b 墙钟 70s 与 tsc 内部 48s 的差值 ≈ 20s+ 为 vue-tsc/Volar SFC 转换开销"，据此制定 SFC 转换开销优化实验。

## 7.2 实验设计与数据

**预备测量**（定位开销结构）：

| 测量项 | 耗时 | 推断 |
|--------|------|------|
| `vue-tsc --noEmit -p tsconfig.node.json`（仅 1 个文件 vite.config.ts） | 39.7s | **进程启动 + 工具链/类型加载是地板开销**，与被查代码量基本无关 |
| `vue-tsc -p tsconfig.app.json --extendedDiagnostics` 内部 Check time | 13.01s | 类型计算本身很轻（见 §五） |

**skipTemplateCodegen 对照实验**（临时 `tsconfig.app.fast.json`（extends + `vueCompilerOptions.skipTemplateCodegen`），干净环境、严格串行、清理全部残留 node 进程后测量）：

| 变体 | 耗时（同轮对比） | 差异 |
|------|------|------|
| 全量 `vue-tsc -b`（含模板虚拟代码生成） | 95.0s | 基准 |
| fast（skipTemplateCodegen: true）冷 | 92.0s | **-3.2%** |
| fast 热 | 90.6s | **-4.6%** |

> 测量方法说明：本机存在明显的环境噪声（同命令历史测值 70.2s ↔ 136.8s 波动），故采用**同轮次内对照**（连续执行、同条件）取相对差值；并发后台任务残留曾污染一轮数据（fast 冷跑 252s），已作废重测。

## 7.3 结论（证伪 + 修正归因）

1. **SFC 模板转换开销实测仅占 ~5%**：本项目仅 23 个 SFC，skipTemplateCodegen 全开只省 4.4s。v1.1"-b 与 -p 差值 ≈20s 为 SFC 转换开销"的归因不成立——该差值实为 build 模式编排 + 测量噪声。
2. **真实开销结构**：`进程启动 + Volar 工具链加载 + node_modules 1529 个类型文件的解析`（39.7s 地板）>> 类型检查本身（13s）>> SFC 转换（~5%）。
3. **不采纳 skipTemplateCodegen**：~5% 收益不抵丢失模板类型检查（模板内组件 props/表达式校验）的代价；实验用 tsconfig.app.fast.json 已删除，`type-check` 保持 `vue-tsc -b`（单进程覆盖 app+node 双配置，已是最优形态）。

## 7.4 后续若需再提速的可行方向（按预期收益排序）

| 方向 | 预期收益 | 代价 |
|------|----------|------|
| IDE 内 Volar 诊断替代 CLI 全量（按需检查） | 高（去掉启动地板） | 门禁仍需 CLI 全量兜底 |
| 升级 vue-language-tools 新版本（性能持续改进） | 中 | 版本回归验证 |
| 缩小 node_modules 类型解析面（如 element-plus 按需引入的类型传播） | 中 | 侵入性高，不建议主动做 |
| `skipTemplateCodegen` | **~5%（实测）** | 丢模板类型检查，**不采纳** |

## 7.5 方法论沉淀

**先分离开销结构，再选优化方向；同轮次对照测量抗环境噪声；负结论同样是交付**——本次实验避免了团队后续在该方向投入无效优化。已同步沉淀至 `doc/_archive/TS性能优化思路与方案` 的知识库。
