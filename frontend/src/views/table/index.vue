<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { list } from '@/api/table'
import type { TableItem } from '@/api/table'

const tableData = ref<TableItem[]>([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)

async function fetchData() {
  // res 类型为 ApiResponse<TableListData>，非 20000 已由拦截器统一 reject
  const res = await list({ page: page.value, limit: limit.value })
  tableData.value = res.data.items
  total.value = res.data.total
}

onMounted(fetchData)
</script>

<template>
  <div class="app-container">
    <el-table :data="tableData" v-loading="!tableData.length" border>
      <el-table-column label="Date" prop="date" width="180" />
      <el-table-column label="Name" prop="name" width="180" />
      <el-table-column label="Address" prop="address" />
    </el-table>
    <el-pagination
      class="pagination-container"
      background
      layout="prev, pager, next, jumper"
      :total="total"
      :page-size="limit"
      :current-page="page"
      @current-change="(p: number) => { page = p; fetchData() }"
    />
  </div>
</template>

<style lang="scss" scoped>
.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
