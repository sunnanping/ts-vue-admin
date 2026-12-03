# TypeScript 性能优化思路与方案（通用沉淀）

| 项 | 内容 |
|----|------|
| 文档性质 | 跨项目通用方案沉淀（归档） |
| 版本 | v1.0 |
| 编制日期 | 2026-12-01 |
| 沉淀来源 | vue-admin-template 项目 TS 性能优化实践 |
| 适用范围 | TypeScript / Vue3+Vite / 前端工程化项目 |

## 变更历史

| 日期 | 版本 | 变更内容 |
|------|------|----------|
| 2026-12-01 | v1.0 | 首版：编译工程层 / 类型系统层 / 运行时层三维度方案 |
| 2026-12-01 | v1.1 | 新增 §五：vue-tsc/Volar 开销结构实测与修正（SFC 转换非瓶颈、启动地板、测量纪律） |

---

# 一、编译与类型检查性能（工程层，收益最大）

## 1.1 检查与构建解耦（首选方案）

- **原理**：`tsc/vue-tsc` 全量类型检查重；esbuild/swc 只做转译（剥离类型）极快。两者解耦后构建速度提升数倍，类型检查异步/独立执行
- **做法**：
  - `build` 脚本只跑 bundler（vite build 内部即 esbuild 转译）
  - 类型检查独立脚本 `type-check`（`tsc/vue-tsc --noEmit`），作为 CI/合并门禁
- **代价**：构建产物不做类型把关，必须保证 type-check 在门禁链路上，否则失去 TS 价值

## 1.2 收窄检查范围

- tsconfig 显式 `include`/`exclude`，不整仓扫描
- 大仓用 **Project References**（`composite: true` + `-b` 模式）拆分子项目，增量编译只重编受影响部分

## 1.3 增量与缓存

- `incremental: true` / build 模式自动写 `.tsbuildinfo`，二次检查只看变更
- CI 缓存 `tsbuildinfo` 与 node_modules
- monorepo 配 turborepo/nx 按哈希缓存编译任务

## 1.4 库检查与降级项

- `skipLibCheck: true`（跳过第三方 .d.ts 内部一致性检查，几乎必开）
- `isolatedModules: true`（约束代码可被单文件转译器安全处理，为 esbuild/swc 铺路）

## 1.5 工具链选型参考

| 场景 | 转译 | 类型检查 |
|------|------|----------|
| Vue3 + Vite | vite（esbuild） | vue-tsc 独立旁路 |
| React + Vite | vite/esbuild | tsc --noEmit 独立 |
| Webpack 老仓 | swc-loader / babel | fork-ts-checker 插件异步化 |
| monorepo | 各包子项目 references | -b 增量 + 远程缓存 |

# 二、类型系统开销（类型层）

1. **避免重类型计算**：少写深度递归类型（DeepPartial 等）；工具类型分层缓存中间结果；大字面量联合（数百成员）拖慢检查与提示，必要时折中为 `string` + 常量断言
2. **控制推导复杂度**：公共 API 显式标注返回类型；克制 Template Literal 类型深层嵌套
3. **泛型与重载**：重载数量最小化（逐个尝试匹配）；泛型约束用简单结构
4. **诊断定位**：`tsc --extendedDiagnostics` 看 checkTime/类型实例化数；`--generateTrace` 定位慢文件慢类型

# 三、运行时性能（代码层）

TS 编译后即 JS，运行时优化原则是**别让类型机制产生运行时负担**：

1. `enum`（非 const）与 `namespace` 生成额外运行时对象 → 优先字面量联合 + `as const` 映射对象
2. 装饰器 reflect-metadata 按需引入，不为类型信息引入运行时
3. 类型断言/泛型零运行时成本，放心使用；不要用运行时代码模拟类型能力

# 四、优先级与实施次序

| 层面 | 投入产出比 | 第一动作 |
|------|-----------|----------|
| 编译工程层 | ⭐⭐⭐ | 检查/构建解耦 + 增量缓存 |
| 类型层 | ⭐⭐ | extendedDiagnostics 定位慢类型后重构 |
| 运行时层 | ⭐ | 代码评审注意 enum/namespace 即可 |

## 实测参考数据（vue-admin-template，2026-12-01）

| 命令 | 耗时 |
|------|------|
| `vue-tsc -b`（冷） | 70.2s |
| `vite build`（esbuild 转译 + rollup） | 116.3s |
| 原 `build` = 两者串行 | ≈ 186s |
| 解耦后单次构建 | ≈ 116s（**-38%**），类型检查独立门禁化 |

# 五、vue-tsc/Volar 开销结构实测（重要修正，2026-12-01）

针对"vue-tsc 比 tsc 慢"的常见痛点，实测分解开销结构（Vue3 + 23 个 SFC + element-plus 项目）：

| 开销层 | 实测占比 | 数据 |
|--------|----------|------|
| **进程启动 + Volar 工具链加载 + node_modules 类型解析** | **地板 ~40s** | 仅检查 1 个文件的 tsconfig 也要 39.7s |
| 类型检查（Check time） | 13s | extendedDiagnostics；41K Types / 185K Instantiations 属正常水平 |
| SFC 模板虚拟代码生成 | **~5%** | skipTemplateCodegen 全开仅省 4.6%（95.0s → 90.6s 同轮对照） |

**关键结论（负结论即价值）**：
1. 项目规模在 10 万行以下时，SFC 转换几乎不是瓶颈，**不要**用 skipTemplateCodegen 换 ~5%（会丢模板类型检查）
2. CLI 全量类型检查的地板是进程启动，优化方向是**减少进程数**（`-b` 单进程多配置）与**按需检查**（IDE 内诊断），而非调 SFC 编译选项
3. 测量纪律：机器噪声可使同命令波动 ±50%，必须**同轮次内对照**（连续执行、先清残留进程），取相对差值而非跨轮绝对值
