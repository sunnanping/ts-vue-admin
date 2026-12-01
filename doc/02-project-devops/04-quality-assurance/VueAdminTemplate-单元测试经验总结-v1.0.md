# Vue Admin Template · 单元测试经验总结

| 项目 | 内容 |
|------|------|
| 文档名称 | VueAdminTemplate-单元测试经验总结 |
| 版本 | v1.0 |
| 编制日期 | 2026-12-01 |
| 承接文档 | 单元测试覆盖率报告 v1.0（同目录） |
| 沉淀去向 | 跨项目 skill：`vue-frontend-unit-test-100`（c:\Users\HW\.trae-cn\skills\） |
| 文档层级 | 02-project-devops/04-quality-assurance |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v1.0 | 首版：16.84% → 100% 全过程踩坑与方法论沉淀 | 本轮完整执行记录 |

---

# 一、最重要的三条经验

1. **100% 覆盖率的价值在缺陷而不在数字**。本轮冲分支覆盖直接揪出 2 个真实产品缺陷：`.then()` 无 `.catch` 的未处理 rejection（用户点"取消"必现）、Pinia setup store 普通值 state 导致 `storeToRefs` 失效（配置项静默失效）。这两类缺陷 UAT 都很难暴露。
2. **覆盖率门禁必须写进配置**（`coverage.thresholds`），否则覆盖率只是报表不是约束；覆盖范围必须显式 include/exclude 并说明理由，否则"100%"是含糊的。
3. **istanbul 优先于 v8**（Vue SFC 场景）。v8 对 `<script setup>` 编译产物与模板 render 函数的映射不精确，会出现"已执行代码报未覆盖"的鬼影；istanbul 插桩映射精确，且两家结果一致时才能确认缺口真实存在。

# 二、测试基建踩坑实录（环境层）

| 坑 | 现象 | 根因 | 对策 |
|----|------|------|------|
| forks worker 启动超时 | `Failed to start forks worker / Timeout waiting for worker to respond`，一次运行 15 个文件超时 | istanbul 插桩下 fork 冷启动超过 60s 握手限制（Windows + 重型依赖链） | `pool: 'vmThreads'`——运行时间从 950s 降到 60s，且保持文件级隔离 |
| 并发 jsdom 风暴 | 16 次环境创建共 466s | 默认并行 fork × 每文件新建 jsdom | `fileParallelism: false` 串行 |
| isolate:false 假优化 | A 文件 `vi.mock('@/api/user')` 污染 B 文件真实 store 测试 | 关闭隔离后模块注册表跨文件共享 | **永远保持默认 isolate:true**，性能用 vmThreads + 串行解决 |
| 残留 node 进程 | 前次运行的 worker 未退出，后续运行雪上加霜 | 运行中断后 worker 泄漏 | 重跑前清理 node 进程 |

# 三、jsdom 状态泄漏（测试层，最高频翻车点）

1. **cookie 跨测试持久化**：`closeSideBar` 写 `sidebarStatus=0` 后，下一个用例的新 store 初始化直接读到关闭态——症状是"前一个用例污染后一个"，且失败点离根因很远。对策：beforeEach `Cookies.remove()`。
2. **失败用例泄漏监听器**：断言失败提前抛错，`wrapper.unmount()` 不执行，resize 监听器泄漏继续写 store。一个用例失败会引起后续用例连锁失败——**先修前序失败用例，再看待议用例**。
3. **失败用例泄漏组件**：同上，未卸载组件的 DOM/全局副作用会干扰后续挂载。

# 四、Vue SFC 组件测试模式（方法层）

| 需求 | 标准做法 |
|------|----------|
| 未注册的 el-* 组件 | defineComponent stub 渲染 slot + `data-*` 属性透传，断言 DOM 属性 |
| 模板里的 `$route` | `global.mocks: { $route: { path } }`，不装真 router |
| 模板 ref 拿 expose 方法 | stub 的 setup **返回共享 mock 引用**（严禁在 stub 内写死实现覆盖注入行为） |
| 触达 setup 内部 ref | `(wrapper.vm.$.setupState).formRef = null`（proxyRefs 自动解包），覆盖 `if (!x) return` 防御分支 |
| composable 生命周期 | 空壳组件 `setup: () => useXxx()` 挂载；innerWidth 用 defineProperty；document.hidden 用可配置自有属性 + afterEach delete（**不要叠 vi.spyOn**） |
| v-model 覆盖 | stub 输入框必须 `$emit('update:modelValue')` 并用 `setValue()` 触发——否则编译出的 onUpdate 内联函数永远统计为未覆盖函数 |
| Pinia | 真实 `createPinia()` + 直接赋值最可靠；createTestingPinia 会 stub actions、initialState 对普通值无效 |

# 五、覆盖率驱动重构判断标准

- **模板不可达的死分支**（如 `if (!path)` 但模板已短路）→ 直接删除并注释说明，这是 100% 分支覆盖的副产品价值
- **闭包内的校验器/规则**（stub 掉表单后永远执行不到）→ 提取独立模块（`views/login/rules.ts`），本身就该独立单测
- **懒加载路由 `() => import()` 是函数**会被统计 → 递归调用全部 component loader 一箭双雕（覆盖 + 验证模块可解析）
- **纯静态模板/构建期模块** → 显式 exclude + 报告说明，由 UAT 端到端覆盖；不为凑数字写空测试

# 六、跨项目沉淀

方法论已固化为跨项目 skill：`vue-frontend-unit-test-100`（SKILL.md 含覆盖范围裁剪模板、SFC 测试模式代码片段、泄漏坑位对照表、provider 选型、重构判断标准）。下个 Vue 项目冲 100% 覆盖率可直接引用，预计省去本轮 80% 的试错成本。
