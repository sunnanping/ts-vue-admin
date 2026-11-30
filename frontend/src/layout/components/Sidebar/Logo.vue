<script setup lang="ts">
// Simple Logo placeholder
</script>

<template>
  <div class="logo-container">
    <h1 class="title">Vue Admin</h1>
  </div>
</template>

<style lang="scss" scoped>
@import '@/assets/styles/variables.scss';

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
</style>
