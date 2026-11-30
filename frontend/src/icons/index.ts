import { createApp } from 'vue'

const modules = import.meta.glob('./svg/*.svg', { eager: true })

export default function SvgIcon() {
  // svg icons are auto-registered by vite-plugin-svg-icons
}

// 导出一个空函数即可，vite-plugin-svg-icons 会处理 sprite 生成
// 这里只是触发 import.meta.glob 让所有 SVG 被打包
void modules
