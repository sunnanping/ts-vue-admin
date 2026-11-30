<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useSettingsStore } from '@/stores/settings'
import { constantRoutes } from '@/router'
import SidebarItem from './SidebarItem.vue'

const appStore = useAppStore()
const settingsStore = useSettingsStore()

const sidebar = computed(() => appStore.sidebar)
const sidebarLogo = computed(() => settingsStore.sidebarLogo)
const device = computed(() => appStore.device)

const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile'
}))
</script>

<template>
  <div :class="['sidebar', classObj]" class="sidebar-container">
    <div v-if="sidebarLogo" class="logo-container">
      <h1 class="title">Vue Admin</h1>
    </div>
    <el-menu
      :default-active="$route.path"
      :collapse="!sidebar.opened"
      :collapse-transition="false"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      unique-opened
    >
      <sidebar-item v-for="(route, index) in constantRoutes" :key="route.path + index" :item="route" />
    </el-menu>
  </div>
</template>

<style lang="scss" scoped>
@import '@/assets/styles/variables.scss';

.sidebar-container {
  -webkit-transition: width 0.28s;
  transition: width 0.28s;
  width: $sideBarWidth !important;
  background-color: $sideBarBg;
  height: 100%;
  position: fixed;
  font-size: 0px;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  overflow-x: hidden;
  overflow-y: auto;

  &.hideSidebar {
    width: 54px !important;
  }

  .el-menu {
    border: none;
    height: 100%;
    width: 100% !important;
  }

  .logo-container {
    height: $sideBarLogoHeight;
    line-height: $sideBarLogoHeight;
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
