<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import { constantRoutes } from '@/router'
import SidebarItem from './SidebarItem.vue'

const settingsStore = useSettingsStore()
const { sidebarLogo } = storeToRefs(settingsStore)

function isExternal(path: string): boolean {
  return /^https?:\/\//.test(path)
}

// 统一处理菜单 select：http 前缀 → window.open 新标签页
function handleSelect(index: string) {
  if (isExternal(index)) {
    window.open(index, '_blank', 'noopener,noreferrer')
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
  transition: width 0.28s;
  width: 210px !important;
  background-color: #304156;
  height: 100%;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  overflow-x: hidden;
  overflow-y: auto;

  .el-menu {
    border: none;
    height: 100%;
    width: 100% !important;
  }

  .logo-container {
    height: 50px;
    line-height: 50px;
    background: #263445;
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
