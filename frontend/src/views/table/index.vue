<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { list } from '@/api/table'

interface Row {
  id: number
  date: string
  name: string
  address: string
}

interface TableResponse {
  code: number
  data: { total: number; items: Row[] }
}

const tableData = ref<Row[]>([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)

async function fetchData() {
  const res = (await list({ page: page.value, limit: limit.value })) as unknown as TableResponse
  if (res.code === 20000) {
    tableData.value = res.data.items
    total.value = res.data.total
  }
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
