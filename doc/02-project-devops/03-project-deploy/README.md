# 03-project-deploy · 部署层

本目录存放**部署级**资料：环境依赖、构建与发布流程、部署脚本说明、部署级验收手册。

| 文档 | 说明 |
|------|------|
| [TSVueAdmin-本地开发与部署说明-v0.1.md](TSVueAdmin-本地开发与部署说明-v0.1.md) | 本地环境、构建命令、环境变量、静态部署方式 |

## 边界

- 归本目录：部署方式、构建产物、环境依赖、Nginx/静态托管配置、部署级 UAT 手册。
- 不归本目录：测试报告与 UAT 执行清单 → `04-quality-assurance`；上线后运行/值班/SLA → `05-project-operation-maintenance`。