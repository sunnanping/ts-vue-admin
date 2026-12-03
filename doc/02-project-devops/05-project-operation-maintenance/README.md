# 05-project-operation-maintenance · 运维与运营层

本目录存放**上线后持续运行**相关资料：运行手册、值班安排、SLA 报告、故障复盘、容量规划。

| 文档 | 说明 |
|------|------|
| [TSVueAdmin-运行手册-v0.1.md](TSVueAdmin-运行手册-v0.1.md) | 日常启动/停止、发布、回滚、排障 |

规划中（按需补充）：

| 文档 | 触发时机 |
|------|----------|
| `TSVueAdmin-值班表.md` | 进入正式运维期 |
| `TSVueAdmin-SLA报告-{季度}.md` | 有线上 SLA 承诺后按季输出 |
| `TSVueAdmin-故障复盘-{日期}-{编号}.md` | 每次 P1/P2 故障后 |
| `TSVueAdmin-容量规划-{年度}.md` | 年度/季度规划 |

## 边界

- 归本目录：运行手册、值班、SLA、复盘、容量。
- 不归本目录：部署脚本与部署说明 → `03-project-deploy`；测试报告 → `04-quality-assurance`。