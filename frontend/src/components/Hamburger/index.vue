<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const hamburger = computed(() => appStore.sidebar.opened)

function toggle() {
  appStore.toggleSideBar()
}
</script>

<template>
  <div class="hamburger-container" :class="{ 'is-active': !hamburger }" @click="toggle">
    <line-to-left v-if="hamburger" class="hamburger-icon" />
    <line-to-right v-else class="hamburger-icon" />
  </div>
</template>

<style lang="scss" scoped>
.hamburger-container {
  line-height: 46px;
  height: 100%;
  float: left;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: rgba(0, 0, 0, 0.025);
  }
}
</style>
