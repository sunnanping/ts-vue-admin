import 'vue-router'

/** 路由 meta 字段类型扩展：全仓 meta 访问获得编译期检查 */
declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题（document.title / 侧边栏 / 面包屑） */
    title?: string
    /** 侧边栏 SVG 图标名（src/icons/svg 下的文件名） */
    icon?: string
    /** 是否在侧边栏隐藏 */
    hidden?: boolean
  }
}
