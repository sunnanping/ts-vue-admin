---
name: vue-admin-refactor-pipeline
description: Bootstraps a Vue3+TS+Vite admin template init or refactor following the PanJiaChen/vue-admin-template pattern. Use when user asks to create a Vue admin template from scratch, refactor an existing Vue2 admin panel to Vue3+TS, or align a Vue admin UI against an open-source reference. Do not use for plain SPA or marketing sites.
---

# Vue Admin Template Refactor Pipeline

Execute a 10-step continuous-delivery pipeline to bootstrap or refactor a Vue3 admin template. Each step is independently verified. Stop only when all gates pass or when user overrides.

## Prerequisites

- Windows environment: `$env:PATH = "E:\Program Files\node\v24.22.1;$env:PATH"` before every `npm` / `npx` command
- Git repo already initialized at project root
- Optional: reference source repo (e.g. `PanJiaChen/vue-admin-template`) for UI diff alignment

## 10-Step Pipeline

### Step 1 — Scaffold + Login Loop + Mock

- `npm create vite@6.x . -- --template vue-ts`
- Install: `vue-router@4 pinia axios js-cookie nprogress`
- Install dev: `vite-plugin-mock unplugin-auto-import unplugin-vue-components @types/node`
- Create `vite.config.ts` with `AutoImport({ imports: ['vue','vue-router','pinia'], resolvers: [ElementPlusResolver()] })`
- `mock/user.ts` returns `{ code: 20000, data: { token: 'admin-token' } }` for `POST /dev-api/user/login`
- Pinia user store with `login({username,password}) → setToken()`, `getInfo() → populate name/avatar`, `logout()`, `resetToken()`
- `src/views/login/index.vue` — username/password form, validUsername whitelist
- `src/permission.ts` — `router.beforeEach` guard + NProgress + whitelist
- `README.md` with tech stack + quick start

**Gate**: `npm run dev` → http://localhost:9528 → login admin/111111 → Dashboard

### Step 2 — Element Plus On-Demand

- Install: `element-plus @element-plus/icons-vue unplugin-vue-components`
- `ElementPlusResolver()` in both `AutoImport` and `Components`
- Remove `app.use(ElementPlus)` from main.ts
- `App.vue`: `<el-config-provider :locale="zhCn">` — **zhCn must be imported in App.vue itself** (not main.ts)
- Verify: all pages render, `npm run build` shows Element Plus chunk tree-shaken

**Gate**: `npm run build` → index.js gzip smaller than full-import baseline

### Step 3 — Sass Deprecation Cleanup

- Remove all `@import` from `.vue` `<style lang="scss">` blocks
- Remove all `@import` from `index.scss` top — replace with `@use`
- In `vite.config.ts`: `css.preprocessorOptions.scss.additionalData = '@use "@/assets/styles/variables" as *;'`
- Verify: no `@import` deprecation warnings in dev console

**Gate**: dev server console shows 0 Sass warnings

### Step 4 — Visual Theme 1:1 Alignment

- Read reference repo `src/styles/variables.scss` — copy **all 8 SCSS token values** verbatim
- Read reference `src/styles/sidebar.scss` — copy **all nested selector blocks** verbatim
- Read reference `src/styles/element-ui.scss` — migrate each override to Element Plus equivalents
- Create `src/assets/styles/transition.scss` with fade + fade-transform + breadcrumb classes
- `src/assets/styles/index.scss` — `@use './variables'` then `@use './mixin'` then `@use './transition'` then `@use './element-plus'` then `@use './sidebar'`; include `label { font-weight: 700 }` and `.app-container { padding: 20px }`
- **Mandatory diff check**: Read reference → Read target → diff → replace only, no invention

**Gate**: Sidebar shows deep blue #304156; menu hover #263445; sub-menu #1f2d3d; active text #409eff

### Step 5 — ESLint + Prettier Engineering

- Install dev: `eslint eslint-plugin-vue @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier`
- Create `eslint.config.js` (flat config):
  - Two configs: `**/*.{ts,js}` uses `@typescript-eslint/parser`; `**/*.vue` uses `vue-eslint-parser` outer + `@typescript-eslint/parser` inner for `<script>`
  - Globals: `console`, `document`, `window`, `Element`, `HTMLDivElement`
  - Rules: `vue/multi-word-component-names: off`, `no-unused-vars: off` (Vue files, TS plugin is more precise), `@typescript-eslint/no-unused-vars: warn` with `argsIgnorePattern: "^_"`
- `.prettierrc.json`: `semi: false`, `singleQuote: true`, `trailingComma: "none"`, `endOfLine: "lf"`, `printWidth: 100`
- Add scripts: `lint`, `lint:fix`, `format`, `format:check`

**Gate**: `npm run lint` → 0 errors, 0 warnings

### Step 6 — Vitest Unit Tests

- Install dev: `vitest @vue/test-utils jsdom @pinia/testing`
- `vitest.config.ts`: `environment: 'jsdom'`, alias `@`, setupFiles
- **vi.mock hoisting rule**: when mocking modules in tests, use `vi.hoisted(() => ({ mockXxx: vi.fn() }))` to lift mock variables above vi.mock factory
- **Pinia isolation rule**: each `beforeEach` must call `setActivePinia(createPinia())` to reset store state
- **Cookie restore test rule**: testing store initial state from cookie requires rebuilding pinia (store closure re-executes)

**Gate**: `npm run test` → all tests pass

### Step 7 — Dev E2E Acceptance

- `npm run dev` on port 9528
- Run browser verification covering 7 flows:
  1. Login admin/111111 → auto-token → Dashboard
  2. Dashboard renders (Welcome + Features + Quick Start cards)
  3. Example group icon + Example/Table pagination with mock data
  4. Hamburger toggle sidebar 210px ↔ 54px, js-cookie persistence
  5. External Link opens new tab via `window.open`
  6. NProgress fade-in on route change
  7. Console: 0 errors (no Sass deprecation, no uncaught TS, no 404 API)

**Gate**: All 7 flows PASS

### Step 8 — UI Diff Alignment (vs Reference Open-Source Project)

- Read reference repo files:
  - `src/styles/{variables,sidebar,mixin,index,element-ui,transition}.scss`
  - `src/router/index.js`
  - `src/settings.js`
  - `src/layout/index.vue` + `components/*.vue`
  - `src/views/*/index.vue`
- Read own files → line-by-line diff → replace
- **Never invent new structure or DOM/CSS**: only copy exact values, class names, selectors
- Known translation points:
  - `hidden: true` at route level → `meta.hidden: true` (Vue3 RouteRecordRaw has no top-level hidden)
  - `:export {}` in variables.scss → not needed (Pinia replaces webpack magic)
  - Element UI icons → SVG via vite-plugin-svg-icons, or @element-plus/icons-vue
  - `vue-meta` → native `document.title` or `@unhead/vue`

**Gate**: Visual 1:1 parity with reference on sidebar + navbar + breadcrumb + page containers

### Step 9 — Production Build + Preview

- `npm run build` → all inline (do NOT use rollupOptions.external without vite-plugin-cdn-import, it leaves bare imports)
- `.env.production`: `VITE_BASE_API=/prod-api`
- `.env.preview`: `VITE_BASE_API=/dev-api` (for preview-mode build with mock-compatible paths)
- vite.config.ts: `viteMockServe({ enable: command !== 'build' })` — works for dev + preview, off for pure dist build

**Gate**: `npm run build` → index.js gzip ≤ 200KB; `npm run preview` → dist renders without bare import errors; login API 404 is expected (mock only in dev)

### Step 10 — Commit + Tag

Each step → one atomic commit with descriptive message. Finalize with annotated tag.

Format:
```
commit -m "feat: <what changed>"
git tag -a vX.Y.Z -m "vX.Y.Z — <summary>"
```

## Known Pitfalls (Don't Repeat)

| # | Pitfall | Fix |
|---|---|---|
| 1 | `__dirname` in vite.config.ts | Use `fileURLToPath(new URL(dir, import.meta.url))` |
| 2 | Sass `@import` deprecation | Delete from .vue blocks; vite.config.ts `additionalData` inject |
| 3 | CDN external bare import crash | External leaves `import 'vue'` untransformed → must inline or use vite-plugin-cdn-import |
| 4 | Element Plus locale lost after on-demand | `<el-config-provider :locale="zhCn">` in App.vue, zhCn imported there |
| 5 | `router.matcher` does not exist | Vue Router 4 removed it; resetRouter() can be empty or route-based |
| 6 | `@click.stop` on el-menu-item | Not supported; handle `@select` on parent menu with URL prefix check for external links |
| 7 | vite-plugin-mock preview-only | Only dev server has connect pipeline; preview is serve-static. Mock disabled in dist build by design |
| 8 | vi.mock hoisting | Mock variables must be in vi.hoisted or vi.mock factory cannot reference them |
| 9 | Sidebar alwaysShow/noRedirect | Single visible child → auto-collapses to child menu unless parent.meta.alwaysShow=true |

## PowerShell Cheat Sheet

```powershell
# PATH must be set for every npm/npx in PowerShell 5
$env:PATH = "E:\Program Files\node\v24.22.1;$env:PATH"

# Run all gates in sequence
cd D:\project\trae\ui\vue-admin-template\frontend
npm run test 2>&1 | Select-Object -Last 5
npm run lint 2>&1 | Select-Object -Last 3
npm run build 2>&1 | Select-Object -Last 3
```
