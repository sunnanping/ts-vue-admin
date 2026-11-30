<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <section class="app-main">
    <RouterView v-slot="{ Component }">
      <transition name="fade-transform" mode="out-in">
        <keep-alive>
          <component :is="Component" />
        </keep-alive>
      </transition>
    </RouterView>
  </section>
</template>

<style lang="scss" scoped>
@import '@/assets/styles/variables.scss';

.app-main {
  min-height: calc(100vh - $navbarHeight);
  width: 100%;
  position: relative;
  overflow: hidden;
}

.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.5s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
