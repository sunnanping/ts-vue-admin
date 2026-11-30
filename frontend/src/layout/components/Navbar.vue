<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { ElMessageBox, ElMessage } from 'element-plus'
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
  try {
    await ElMessageBox.confirm('Are you sure to log out?', 'Confirm', {
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      type: 'warning'
    })
    await userStore.logout()
    ElMessage.success('Log out successfully')
    router.push(`/login?redirect=${route.path}`)
  } catch {
    // cancelled
  }
}
</script>

<template>
  <div class="navbar">
    <div class="hamburger-container" @click="toggleSideBar">
      <svg-icon icon-class="hamburger" class="hamburger" :class="{ 'is-active': !sidebar.opened }" />
    </div>
    <breadcrumb />
    <div class="right-menu">
      <el-dropdown trigger="click">
        <span class="user-info">
          <img :src="userStore.avatar" class="avatar" alt="avatar" />
          <span class="username">{{ userStore.name || 'Admin' }}</span>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleLogout">Log out</el-dropdown-item>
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
  padding: 0 16px;
}

.hamburger-container {
  line-height: 46px;
  height: 100%;
  cursor: pointer;
  transition: background 0.3s;
  padding: 0 16px;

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

.right-menu {
  margin-left: auto;
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;

  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
  }

  .username {
    margin-left: 8px;
    font-size: 14px;
  }
}
</style>
