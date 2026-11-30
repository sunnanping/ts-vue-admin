<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

const props = defineProps<{
  item: RouteRecordRaw
}>()

// Recursive component self-reference - Vue3 <script setup> needs this
defineOptions({ name: 'SidebarItem' })

const visibleChildren = computed(() => {
  return (props.item.children || []).filter(child => !child.meta?.hidden)
})

const hasOneShowingChild = computed(() => {
  return visibleChildren.value.length === 1
})

const onlyChild = computed(() => visibleChildren.value[0])
</script>

<template>
  <template v-if="!item.meta?.hidden">
    <!-- External link -->
    <el-menu-item v-if="item.path?.startsWith('http')" :index="item.path" target="_blank">
      <svg-icon v-if="item.meta?.icon" :icon-class="item.meta.icon as string" />
      <template #title>{{ item.meta?.title }}</template>
    </el-menu-item>

    <!-- Single child (flat menu item) -->
    <el-menu-item
      v-else-if="hasOneShowingChild && (onlyChild.component || item.component)"
      :index="(onlyChild?.path ? onlyChild.path : item.path) as string"
    >
      <svg-icon v-if="(onlyChild || item).meta?.icon" :icon-class="((onlyChild || item).meta?.icon as string) || ''" />
      <template #title>{{ item.meta?.title || onlyChild?.meta?.title }}</template>
    </el-menu-item>

    <!-- Nested menu -->
    <el-sub-menu v-else-if="item.children && item.children.length > 0" :index="item.path as string">
      <template #title>
        <svg-icon v-if="item.meta?.icon" :icon-class="item.meta.icon as string" />
        <span>{{ item.meta?.title }}</span>
      </template>
      <sidebar-item v-for="(child, index) in visibleChildren" :key="child.path + index" :item="child" />
    </el-sub-menu>
  </template>
</template>
