<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { storeToRefs } from 'pinia'

const appStore = useAppStore()
const { sidebar } = storeToRefs(appStore)

function toggle() {
  appStore.toggleSideBar()
}
</script>

<template>
  <div class="hamburger-container" :class="{ 'is-active': !sidebar.opened }" @click="toggle">
    <svg-icon icon-class="hamburger" class="hamburger-icon" />
  </div>
</template>

<style lang="scss" scoped>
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

.hamburger-icon {
  display: inline-block;
  width: 20px;
  height: 20px;
  transition: transform 0.3s;

  &.is-active {
    transform: rotate(180deg);
  }
}
</style>
