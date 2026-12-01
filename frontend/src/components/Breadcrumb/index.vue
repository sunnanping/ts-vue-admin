<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

const route = useRoute()

const matched = computed(() => {
  return route.matched.filter(
    (item: RouteRecordRaw) => item.meta && item.meta.title && item.meta.title !== 'noRedirect'
  )
})

function isLink(path: string): boolean {
  // 模板侧已用 item.path && 短路，进入此函数时 path 必为非空字符串
  return /^https?:\/\//.test(path)
}
</script>

<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item v-for="(item, index) in matched" :key="item.path">
        <span v-if="index === matched.length - 1" class="no-redirect">{{ item.meta?.title }}</span>
        <router-link v-else-if="item.path && !isLink(item.path)" :to="{ path: item.path }">
          {{ item.meta?.title }}
        </router-link>
        <a v-else-if="item.path" :href="item.path" target="_blank">{{ item.meta?.title }}</a>
        <span v-else>{{ item.meta?.title }}</span>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<style lang="scss" scoped>
.app-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;
  margin-left: 8px;

  .no-redirect {
    color: #606266;
  }
}
</style>
