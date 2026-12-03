# 模块三件套模板说明（spec / tasks / checklist）

> 每个 `MOD-{NN}-{slug}/` 目录固定三件套，缺一不可。本目录只放模板，不放实例。

## 1. 三件套职责边界

| 文件 | 定义什么 | 不定义什么 | 编号 |
|------|----------|------------|------|
| `spec.md` | 模块定位（上下游）、业务口径、对外接口、内部组件、NFR、验收标准 | 不写任务排期、不写勾选状态 | `REQ-{N}` |
| `tasks.md` | 任务卡（开发步骤、依赖、交付说明、变更记录） | 不重定义需求、不重复验收勾选 | `T-{N}` |
| `checklist.md` | 可执行的验收勾选项 + 证据（命令/文件/测试名） | 不写设计推导、不写排期 | 引用 REQ/T |

## 2. 目录与命名

```
doc/02-project-devops/02-solution-implementation/modules/
└── SYS-{NN}-{slug}/
    └── MOD-{NN}-{slug}/
        ├── spec.md
        ├── tasks.md
        └── checklist.md
```

- `MOD` 编号段必须等于所属 `SYS` 编号段（如 `SYS-10-*` 下只能有 `MOD-10-*`）。
- 例外须在 `traceability.yaml` 的 `module_registry.exceptions` 登记。

## 3. 写作要求

- `spec.md` 每个 REQ 必须标注来源 FR 或 NFR（`来源：FR-01`）。
- `tasks.md` 每张任务卡必须承接至少一个 REQ。
- `checklist.md` 每项必须是**可执行、可判定**的（能跑命令、能看文件、能报数值），并在交付时从 `⬜ 待验` 改为 `✅` 并填证据。
- 交付后三件套与 BRD/PRD 同步回填，不允许只改代码不改文档。

## 4. 模板文件

| 文件 | 说明 |
|------|------|
| `spec.template.md` | 模块规格模板 |
| `tasks.template.md` | 模块任务模板 |
| `checklist.template.md` | 模块验收清单模板 |