<script setup lang="ts">
import { onMounted } from 'vue'

onMounted(() => {
  console.log('Dashboard mounted')
})
</script>

<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>Welcome</span>
          </template>
          <p>Welcome to Vue Admin Template!</p>
          <p>This is a Vue 3 + TypeScript + Vite + Element Plus refactor.</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>Features</span>
          </template>
          <ul>
            <li>Vue 3.5 Composition API</li>
            <li>TypeScript strict mode</li>
            <li>Vite fast HMR</li>
            <li>Element Plus 2.9</li>
            <li>Pinia state management</li>
          </ul>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>Quick Start</span>
          </template>
          <p>Username: admin</p>
          <p>Password: 111111</p>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
}
</style>
