<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import Breadcrumb from '@/components/Breadcrumb/index.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const sidebar = computed(() => appStore.sidebar)

function toggleSideBar() {
  appStore.toggleSideBar()
}

async function handleLogout() {
  await userStore.logout()
  router.push(`/login?redirect=${route.path}`)
}
</script>

<template>
  <div class="navbar">
    <div class="hamburger-container" @click="toggleSideBar">
      <svg-icon icon-class="hamburger" class="hamburger" :class="{ 'is-active': !sidebar.opened }" />
    </div>

    <breadcrumb class="breadcrumb-container" />

    <div class="right-menu">
      <el-dropdown trigger="click">
        <div class="avatar-wrapper">
          <img :src="userStore.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" class="user-avatar" alt="avatar" />
          <svg class="el-icon-caret-bottom" viewBox="0 0 1024 1024" width="14" height="14">
            <path d="M512 714.667c-8.533 0-17.067-2.134-23.467-8.534l-256-256c-12.8-12.8-12.8-34.133 0-46.933s34.134-12.8 46.934 0L512 635.733l232.533-232.533c12.8-12.8 34.134-12.8 46.934 0s12.8 34.133 0 46.933l-256 256c-6.4 6.4-14.934 8.534-23.467 8.534z" fill="currentColor"/>
          </svg>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/" class="user-dropdown-link">
              <el-dropdown-item>Home</el-dropdown-item>
            </router-link>
            <a target="_blank" href="https://github.com/PanJiaChen/vue-admin-template/" class="user-dropdown-link">
              <el-dropdown-item>Github</el-dropdown-item>
            </a>
            <a target="_blank" href="https://panjiachen.github.io/vue-element-admin-site/#/" class="user-dropdown-link">
              <el-dropdown-item>Docs</el-dropdown-item>
            </a>
            <el-dropdown-item divided @click="handleLogout">
              <span style="display: block">Log Out</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
}

.hamburger-container {
  line-height: 46px;
  height: 100%;
  padding: 0 16px;
  cursor: pointer;
  transition: background 0.3s;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    background: rgba(0, 0, 0, 0.025);
  }
}

.hamburger {
  display: inline-block;
  width: 20px;
  height: 20px;
  transition: transform 0.3s;

  &.is-active {
    transform: rotate(180deg);
  }
}

.breadcrumb-container {
  flex: 1;
}

.right-menu {
  display: flex;
  align-items: center;
  margin-right: 30px;

  .avatar-wrapper {
    margin-top: 5px;
    position: relative;

    .user-avatar {
      cursor: pointer;
      width: 40px;
      height: 40px;
      border-radius: 10px;
    }

    .el-icon-caret-bottom {
      cursor: pointer;
      position: absolute;
      right: -20px;
      top: 25px;
      font-size: 12px;
      color: #909399;
    }
  }
}

.user-dropdown-link {
  display: block;
  text-decoration: none;
  color: inherit;
}
</style>
