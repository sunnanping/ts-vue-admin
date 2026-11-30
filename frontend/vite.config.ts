import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import { viteMockServe } from 'vite-plugin-mock'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { fileURLToPath, URL } from 'node:url'

// CDN externals — production build only, dev goes through node_modules
const CDN_DEPS = [
  { name: 'vue', var: 'Vue', version: '3.5.46', js: 'vue.global.prod.js' },
  { name: 'vue-router', var: 'VueRouter', version: '4.5.0', js: 'vue-router.global.prod.js' },
  { name: 'pinia', var: 'Pinia', version: '4.1.0', js: 'pinia.iife.prod.js' },
  { name: 'axios', var: 'axios', version: '1.21.1', js: 'axios.min.js' },
  { name: 'js-cookie', var: 'Cookies', version: '3.0.8', js: 'js.cookie.min.js' },
  { name: 'nprogress', var: 'NProgress', version: '0.2.0', js: 'nprogress.min.js' }
]

function genCdnScripts(): string {
  return CDN_DEPS.map(
    d => `<script src="https://cdn.jsdelivr.net/npm/${d.name}@${d.version}/dist/${d.js}"></script>`
  ).join('\n    ')
}

export default defineConfig(({ command }) => {
  const isProd = command === 'build'
  const resolve = (dir: string) => fileURLToPath(new URL(dir, import.meta.url))

  const plugins = [
    vue(),
    createSvgIconsPlugin({
      iconDirs: [resolve('src/icons/svg')],
      symbolId: 'icon-[name]'
    }),
    viteMockServe({ mockPath: 'mock', enable: command === 'serve' }),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      imports: ['vue', 'vue-router', 'pinia'],
      dts: 'src/auto-imports.d.ts'
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: 'src/components.d.ts'
    }),
    // Inject CDN <script> tags into index.html (prod only)
    {
      name: 'cdn-inject',
      transformIndexHtml(html: string) {
        if (!isProd) return html
        const scripts = genCdnScripts()
        return html.replace(
          '<div id="app"></div>',
          `<div id="app"></div>\n    ${scripts}`
        )
      }
    }
  ]

  const external = isProd
    ? ['vue', 'vue-router', 'pinia', 'axios', 'js-cookie', 'nprogress']
    : []

  const globals: Record<string, string> = {
    vue: 'Vue',
    'vue-router': 'VueRouter',
    pinia: 'Pinia',
    axios: 'axios',
    'js-cookie': 'Cookies',
    nprogress: 'NProgress'
  }

  return {
    plugins,
    resolve: { alias: { '@': resolve('src') } },
    css: {
      preprocessorOptions: {
        scss: { additionalData: `@use "@/assets/styles/variables" as *;` }
      }
    },
    server: { port: 9528, open: false, host: true },
    build: {
      outDir: 'dist',
      assetsDir: 'static',
      sourcemap: false,
      chunkSizeWarningLimit: 2000,
      rollupOptions: { external, output: { globals } }
    }
  }
})
