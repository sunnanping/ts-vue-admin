# TS Vue Admin · 本地开发与部署说明 v0.1

| 项目 | 内容 |
|------|------|
| 文档名称 | TSVueAdmin 本地开发与部署说明 |
| 版本 | v0.1 |
| 编制日期 | 2026-12-03 |
| 适用工程 | `frontend/`（Vue 3 + TypeScript + Vite 8） |

## 变更历史

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-03 | v0.1 | 首版：本地环境、脚本、环境变量、静态部署 | `frontend/package.json`、实际构建产出 |

---

## 1. 环境要求

| 项 | 要求 | 说明 |
|----|------|------|
| Node.js | 20+（本项目在 Node 24 验证） | `node -v` |
| 包管理器 | npm（`package-lock.json`） | 不建议混用 pnpm/yarn |
| 操作系统 | Windows / Linux / macOS | Windows 下 npm 全局命令需确认 PATH |

## 2. 安装与启动

```bash
cd frontend
npm install
npm run dev            # http://localhost:9528 ，账号 admin / 111111
```

> Mock 由 `vite-plugin-mock` 提供，**仅在 dev 生效**（`vite.config.ts` 中 `enable: command !== 'build'`）。

## 3. 可用脚本

| 脚本 | 作用 | 说明 |
|------|------|------|
| `npm run dev` | 开发服务器 | 端口 9528，含 Mock |
| `npm run build` | 生产构建 | 输出 `frontend/dist/`，依赖全部内联 |
| `npm run build:prod` | 生产模式构建 | 显式 `--mode production` |
| `npm run build:stage` | 预发模式构建 | 需 `.env.staging` 时使用 |
| `npm run preview` | 预览 dist | `vite preview`，不启用 Mock |
| `npm run preview:mock` | 产物冒烟 | 以 preview 模式构建 + 预览，用于验证产物可运行 |
| `npm run type-check` | 类型检查 | `vue-tsc -b` |
| `npm run lint` | 代码规范 | ESLint flat config |
| `npm run test` | 单元测试 | Vitest（jsdom） |
| `npm run test:coverage` | 覆盖率 | v8 provider |
| `npm run gate` | 本地全门禁 | type-check → lint → test:coverage |

## 4. 环境变量

| 文件 | 关键变量 | 用途 |
|------|----------|------|
| `.env.development` | `VITE_BASE_API=/dev-api` | 开发，指向 Mock |
| `.env.production` | `VITE_BASE_API=/prod-api` | 生产，指向真实后端（按部署环境调整） |
| `.env.preview` | `VITE_BASE_API=/dev-api` | preview 模式构建（产物冒烟用） |

`VITE_BASE_API` 由 `src/utils/request.ts` 读取，作为 axios `baseURL`。

## 5. 构建与静态部署

```bash
npm run build          # 产出 frontend/dist/
```

| 项 | 说明 |
|----|------|
| 产物结构 | `dist/index.html` + `dist/static/*` |
| 依赖策略 | Vue/Router/Pinia/axios 等全部内联打包（不使用 CDN external，避免裸 import 运行失败） |
| 路由模式 | 若使用 history 模式，需服务端回退到 `index.html`；当前若为 hash 模式则无需额外配置 |
| 部署方式 | 任意静态托管：Nginx / OSS / CDN / 静态站点服务 |

### Nginx 参考（history 模式）

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## 6. 部署前检查

1. `npm run gate` 全绿（类型 + 规范 + 覆盖率）。
2. `npm run build` 成功，`dist/` 无遗留旧文件。
3. `.env.production` 的 API 地址与目标环境一致。
4. 部署后打开页面，控制台无 error，登录链路可用。

## 7. 已知限制

- `vite-plugin-mock` 只在 dev server 生效，`vite preview` 为静态服务，不会拦截 `/dev-api/*`。生产预览需真实后端。
- 组件级 mount 测试在当前环境下会使 Vitest worker 卡死，因此测试覆盖 stores/utils/api 层，UI 采用浏览器验收。