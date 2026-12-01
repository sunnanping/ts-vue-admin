import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      // 与 vite.config.ts 保持一致：布局组件的 scoped SCSS 依赖全局 variables
      scss: { additionalData: `@use "@/assets/styles/variables" as *;` }
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // vmThreads：无 fork 进程开销（istanbul 插桩下 forks 冷启动超 60s 握手超时），
    // 且保持文件级隔离防止 vi.mock 泄漏；串行执行避免资源竞争
    pool: 'vmThreads',
    fileParallelism: false,
    coverage: {
      // istanbul 基于插桩，对 vue SFC <script setup> 与模板的语句/分支映射比 v8 精确
      provider: 'istanbul',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,vue}'],
      exclude: [
        'src/**/*.d.ts',
        // 引导入口与全局守卫：由 UAT 浏览器端到端覆盖
        'src/main.ts',
        'src/permission.ts',
        // 构建期副作用模块（vite-plugin-svg-icons glob 触发器）
        'src/icons/**',
        // 纯模板组件（无脚本逻辑，由 UAT 覆盖）
        'src/App.vue',
        'src/views/dashboard/**',
        'src/views/form/**',
        'src/views/tree/**',
        'src/views/404.vue',
        'src/views/nested/**'
      ],
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100
      }
    },
    setupFiles: ['./vitest.setup.ts']
  }
})
