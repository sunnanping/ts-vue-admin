<script setup lang="ts">
import { computed, h } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { useRouter } from 'vue-router'

defineOptions({ name: 'SidebarItem' })

const props = defineProps<{
  item: RouteRecordRaw
  basePath?: string
}>()

const router = useRouter()

const visibleChildren = computed(() => {
  return (props.item.children || []).filter(child => !child.meta?.hidden)
})

const hasOneShowingChild = computed(() => visibleChildren.value.length === 1)
const onlyChild = computed(() => visibleChildren.value[0])

// External link handling: if path starts with http, render as <a>
const isExternalLink = computed(() => {
  const path = props.item.path || (onlyChild.value?.path as string)
  return typeof path === 'string' && /^https?:\/\//.test(path)
})

function onMenuSelect(index: string) {
  if (isExternalLink.value) {
    window.open(index, '_blank')
  } else {
    router.push(index as string)
  }
}

function resolvePath(route: RouteRecordRaw): string {
  if (!route.path) return ''
  if (typeof route.path === 'string' && route.path.startsWith('http')) return route.path
  return route.path
}

const label = computed(() => props.item.meta?.title || onlyChild.value?.meta?.title || '')
const icon = computed(() => (onlyChild.value?.meta || props.item.meta)?.icon as string | undefined)
const itemPath = computed(() => {
  if (isExternalLink.value) {
    return (onlyChild.value?.path || props.item.path) as string
  }
  return ((onlyChild.value?.component ? onlyChild.value.path : '') || props.item.path) as string
})
</script>

<template>
  <!-- Hidden items skipped -->
  <template v-if="!item.meta?.hidden">
    <!-- External link → plain el-menu-item with target="_blank" -->
    <el-menu-item v-if="isExternalLink" :index="itemPath">
      <svg-icon v-if="icon" :icon-class="icon" />
      <template #title>
        <a :href="itemPath" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;">{{ label }}</a>
      </template>
    </el-menu-item>

    <!-- Single child (leaf) → flat menu item -->
    <el-menu-item v-else-if="hasOneShowingChild && (onlyChild?.component || item.component)" :index="itemPath">
      <svg-icon v-if="icon" :icon-class="icon" />
      <template #title>{{ label }}</template>
    </el-menu-item>

    <!-- Nested submenu -->
    <el-sub-menu v-else-if="item.children && item.children.length > 0" :index="(item.path as string) || ''">
      <template #title>
        <svg-icon v-if="item.meta?.icon" :icon-class="item.meta.icon as string" />
        <span>{{ item.meta?.title }}</span>
      </template>
      <sidebar-item v-for="(child, index) in visibleChildren" :key="child.path + index" :item="child" />
    </el-sub-menu>
  </template>
</template>
