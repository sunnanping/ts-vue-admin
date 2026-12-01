<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'
import { constantRoutes } from '@/router'
import SidebarItem from './SidebarItem.vue'

const router = useRouter()
const settingsStore = useSettingsStore()
const { sidebarLogo } = storeToRefs(settingsStore)

function isExternal(path: string): boolean {
  return /^https?:\/\//.test(path)
}

// 统一处理菜单 select：http 前缀 → window.open 新标签页；内部路由 → router.push
function handleSelect(index: string) {
  if (isExternal(index)) {
    window.open(index, '_blank', 'noopener,noreferrer')
    return
  }
  if (router.currentRoute.value.path !== index) {
    router.push(index).catch(() => undefined)
  }
}
</script>

<template>
  <div class="sidebar-container">
    <div v-if="sidebarLogo" class="logo-container">
      <h1 class="title">Vue Admin</h1>
    </div>
    <el-menu
      :default-active="$route.path"
      :collapse="false"
      :collapse-transition="false"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      unique-opened
      @select="handleSelect"
    >
      <sidebar-item v-for="(route, index) in constantRoutes" :key="route.path + index" :item="route" />
    </el-menu>
  </div>
</template>

<style lang="scss" scoped>
.sidebar-container {
  .logo-container {
    height: 50px;
    line-height: 50px;
    text-align: center;

    .title {
      color: #fff;
      font-size: 16px;
      font-weight: bold;
      margin: 0;
    }
  }
}
</style>
