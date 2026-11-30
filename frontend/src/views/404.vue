<script setup lang="ts">
// 404 page
</script>

<template>
  <div class="error-page">
    <div class="error-status">404</div>
    <div class="error-info">Sorry, you are accessing a page that does not exist.</div>
    <el-button type="primary" @click="$router.push('/')">Home</el-button>
  </div>
</template>

<style lang="scss" scoped>
.error-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .error-status {
    font-size: 140px;
    font-weight: bold;
    color: #409eff;
  }

  .error-info {
    font-size: 16px;
    margin-bottom: 20px;
  }
}
</style>
