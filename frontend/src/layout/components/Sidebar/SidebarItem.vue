<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

defineOptions({ name: 'SidebarItem' })

const props = withDefaults(
  defineProps<{
    item: RouteRecordRaw
    /** 父级完整路径前缀，用于将子路由相对 path 解析为完整路径 */
    basePath?: string
  }>(),
  { basePath: '/' }
)

const visibleChildren = computed(() =>
  (props.item.children || []).filter(child => !child.meta?.hidden)
)

// 是否只有一个可见子项（原版 hasOneShowingChild 的核心判定）
const hasOneShowingChild = computed(() => visibleChildren.value.length === 1)
const onlyChild = computed(() => visibleChildren.value[0])

// 强制显示 submenu：即使只有一个可见子项也展开子菜单
// 原版 item.alwaysShow === true 时覆盖 hasOneShowingChild 逻辑
const alwaysShow = computed(() => props.item.meta?.alwaysShow === true)

function isExternal(path: string): boolean {
  return /^https?:\/\//.test(path)
}

/** 将路由相对 path 与父级 basePath 拼接为完整路径（等价原版 path.resolve 语义） */
function resolvePath(routePath: string): string {
  if (isExternal(routePath)) return routePath
  if (isExternal(props.basePath)) return props.basePath
  if (routePath.startsWith('/')) return routePath
  return `${props.basePath.replace(/\/$/, '')}/${routePath}`
}

// 叶子菜单：优先级 —— 外链 http path > 有 component 的子项 > item 自身有 component
// 注：alwaysShow=true 时 leaf 返回 null，强制显示 el-sub-menu
const leaf = computed(() => {
  if (alwaysShow.value) return null
  // 单个子项场景
  if (hasOneShowingChild.value) {
    const child = onlyChild.value
    if (child && isExternal(child.path)) {
      return { url: child.path, label: props.item.meta?.title || child.meta?.title || '', icon: child.meta?.icon || props.item.meta?.icon }
    }
    if (child?.component) {
      return { url: resolvePath(child.path || props.item.path), label: props.item.meta?.title || child.meta?.title || '', icon: child.meta?.icon || props.item.meta?.icon }
    }
  }
  // 无子项场景
  if (!props.item.children?.length && props.item.path) {
    if (isExternal(props.item.path)) {
      return { url: props.item.path, label: props.item.meta?.title || '', icon: props.item.meta?.icon }
    }
    if (props.item.component) {
      return { url: resolvePath(props.item.path), label: props.item.meta?.title || '', icon: props.item.meta?.icon }
    }
  }
  return null
})
</script>

<template>
  <template v-if="!item.meta?.hidden">
    <!-- 叶子菜单项（el-menu @select 统一处理 http 外链的 window.open） -->
    <el-menu-item v-if="leaf" :index="leaf.url">
      <svg-icon v-if="leaf.icon" :icon-class="leaf.icon" />
      <template #title>{{ leaf.label }}</template>
    </el-menu-item>

    <!-- 嵌套子菜单 -->
    <el-sub-menu v-else-if="item.children && item.children.length > 0" :index="item.path || ''">
      <template #title>
        <svg-icon v-if="item.meta?.icon" :icon-class="item.meta.icon as string" />
        <span>{{ item.meta?.title }}</span>
      </template>
      <sidebar-item
        v-for="(child, i) in visibleChildren"
        :key="child.path + i"
        :item="child"
        :base-path="resolvePath(item.path)"
      />
    </el-sub-menu>
  </template>
</template>
