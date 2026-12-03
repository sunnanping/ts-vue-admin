# TS Vue Admin 重构项目 · 文档索引（doc README）

> 本文件是 `doc/` 目录的唯一入口。目录与命名规范见 `_templates/README.md`；需求到交付的双向追溯规则见 `_templates/traceability-spec.template.md`（本项目生效版为 `_templates/` 内模板说明）。

## 1. 目录结构

```
doc/
├── README.md                                  # 本文件（索引）
├── 00-biz-demand-insight/                     # 业务洞察（BRD 之前的市场/竞品/用户研究）
├── 01-requirement-document/                   # 需求文档：BRD 正式稿
├── 02-project-devops/
│   ├── 01-solution-design/                    # PRD + traceability.yaml（机器可读事实源）
│   ├── 02-solution-implementation/            # 实施计划 / 总结 / 分析报告
│   ├── 03-project-deploy/                     # 部署说明、环境依赖、启动脚本说明
│   ├── 04-quality-assurance/                  # 测试方案 / UAT / 覆盖率 / 经验总结
│   ├── 05-project-operation-maintenance/      # 运行手册、值班、SLA、故障复盘
│   └── _templates/                            # 模块三件套模板（spec/tasks/checklist）
├── _archive/                                  # 归档（只读，不新增）
└── _templates/                                # 全局模板（BRD/PRD/任务拆解/追溯注册表）
```

## 2. 正式文档清单

| 层 | 文档 | 路径 | 版本 |
|----|------|------|------|
| 需求（业务） | 业务需求文档 BRD | [01-requirement-document/TSVueAdmin-重构项目业务需求BRD-v0.1.md](01-requirement-document/TSVueAdmin-重构项目业务需求BRD-v0.1.md) | v0.2 |
| 需求（产品） | 产品需求文档 PRD | [02-project-devops/01-solution-design/TSVueAdmin-重构项目产品需求文档PRD-v0.1.md](02-project-devops/01-solution-design/TSVueAdmin-重构项目产品需求文档PRD-v0.1.md) | v0.2 |
| 追溯事实源 | traceability.yaml | [02-project-devops/01-solution-design/traceability.yaml](02-project-devops/01-solution-design/traceability.yaml) | v0.1 |
| 实施 | TS 性能优化实施计划 | [02-project-devops/02-solution-implementation/TSVueAdmin-TS性能优化实施计划-v1.0.md](02-project-devops/02-solution-implementation/TSVueAdmin-TS性能优化实施计划-v1.0.md) | v1.0 |
| 实施 | TS 性能优化总结报告 | [02-project-devops/02-solution-implementation/TSVueAdmin-TS性能优化总结报告-v1.0.md](02-project-devops/02-solution-implementation/TSVueAdmin-TS性能优化总结报告-v1.0.md) | v1.0 |
| 实施 | TypeScript 重构优势分析报告 | [02-project-devops/02-solution-implementation/TSVueAdmin-TypeScript重构优势分析报告-v1.1.md](02-project-devops/02-solution-implementation/TSVueAdmin-TypeScript重构优势分析报告-v1.1.md) | v1.1 |
| 部署 | 本地开发与部署说明 | [02-project-devops/03-project-deploy/TSVueAdmin-本地开发与部署说明-v0.1.md](02-project-devops/03-project-deploy/TSVueAdmin-本地开发与部署说明-v0.1.md) | v0.1 |
| 质量 | UAT 测试方案 | [02-project-devops/04-quality-assurance/TSVueAdmin-UAT测试方案-v0.1.md](02-project-devops/04-quality-assurance/TSVueAdmin-UAT测试方案-v0.1.md) | v0.1 |
| 质量 | UAT 测试报告 | [02-project-devops/04-quality-assurance/TSVueAdmin-UAT测试报告-v1.0.md](02-project-devops/04-quality-assurance/TSVueAdmin-UAT测试报告-v1.0.md) | v1.0 |
| 质量 | 单元测试用例说明 | [02-project-devops/04-quality-assurance/TSVueAdmin-单元测试用例说明-v1.0.md](02-project-devops/04-quality-assurance/TSVueAdmin-单元测试用例说明-v1.0.md) | v1.0 |
| 质量 | 单元测试覆盖率报告 | [02-project-devops/04-quality-assurance/TSVueAdmin-单元测试覆盖率报告-v1.0.md](02-project-devops/04-quality-assurance/TSVueAdmin-单元测试覆盖率报告-v1.0.md) | v1.0 |
| 质量 | 单元测试经验总结 | [02-project-devops/04-quality-assurance/TSVueAdmin-单元测试经验总结-v1.0.md](02-project-devops/04-quality-assurance/TSVueAdmin-单元测试经验总结-v1.0.md) | v1.0 |
| 运维 | 运行手册 | [02-project-devops/05-project-operation-maintenance/TSVueAdmin-运行手册-v0.1.md](02-project-devops/05-project-operation-maintenance/TSVueAdmin-运行手册-v0.1.md) | v0.1 |

## 3. 维护约定（五条铁律摘要）

1. **数字前缀即生命周期阶段**：`00` 洞察 → `01` 需求 → `02` 设计/实施/部署/质量/运维；不跳号、不乱序。
2. **`_` 前缀 = 工具/模板/归档**，不属于正式交付层。
3. **变更历史只增不改**：每份正式文档头部维护「日期 / 版本 / 变更内容 / 依据」四列表，只追加行。
4. **单一事实源**：需求编号（BC/FR/PC/REQ/T）只在权威位置定义一次；`traceability.yaml` 聚合关联关系。
5. **质量与运维分层**：测试/UAT/覆盖率归 `04-quality-assurance`；运行手册/值班/SLA/复盘归 `05-project-operation-maintenance`；部署说明归 `03-project-deploy`。

## 4. 新增文档时怎么做

1. 先判断归属层：需求 → `01`；设计/实施 → `02`；部署 → `03`；质量 → `04`；运维 → `05`；BRD 之前的研究 → `00`。
2. 文件名格式：`{项目}-{主题}-v{X.Y}.md`（正式文档可中文；模板必须英文 + `.template.` 分隔）。
3. 新建后回填本 README 的「正式文档清单」。
4. 涉及需求编号变化时，同步更新 `01-solution-design/traceability.yaml`。