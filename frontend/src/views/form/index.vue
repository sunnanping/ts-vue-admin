<script setup lang="ts">
import { reactive } from 'vue'

const ruleForm = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: ''
})

const rules = {
  name: [{ required: true, message: 'Please enter Activity name', trigger: 'blur' }],
  region: [{ required: true, message: 'Please select Activity zone', trigger: 'change' }],
  date1: [{ required: true, message: 'Please select time', trigger: 'change' }],
  date2: [{ required: true, message: 'Please select time', trigger: 'change' }]
}
</script>

<template>
  <div class="app-container">
    <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="120px">
      <el-form-item label="Activity name" prop="name">
        <el-input v-model="ruleForm.name" placeholder="Activity name" />
      </el-form-item>
      <el-form-item label="Activity zone" prop="region">
        <el-select v-model="ruleForm.region" placeholder="Activity zone">
          <el-option label="Zone one" value="shanghai" />
          <el-option label="Zone two" value="beijing" />
        </el-select>
      </el-form-item>
      <el-form-item label="Activity time" required>
        <el-form-item prop="date1">
          <el-date-picker v-model="ruleForm.date1" type="date" placeholder="Pick a date" value-format="YYYY-MM-DD" />
        </el-form-item>
        <span style="margin-left: 12px">至</span>
        <el-form-item prop="date2">
          <el-date-picker v-model="ruleForm.date2" type="date" placeholder="Pick a date" value-format="YYYY-MM-DD" />
        </el-form-item>
      </el-form-item>
      <el-form-item label="Instant delivery">
        <el-switch v-model="ruleForm.delivery" />
      </el-form-item>
      <el-form-item label="Activity type">
        <el-checkbox-group v-model="ruleForm.type">
          <el-checkbox label="Online activities" name="type" />
          <el-checkbox label="Promotion activities" name="type" />
          <el-checkbox label="Offline activities" name="type" />
          <el-checkbox label="Simple brand exposure" name="type" />
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="Resources">
        <el-radio-group v-model="ruleForm.resource">
          <el-radio label="Sponsor">Sponsor</el-radio>
          <el-radio label="Venue">Venue</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="Activity form">
        <el-input v-model="ruleForm.desc" type="textarea" placeholder="Activity form" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary">Create</el-button>
        <el-button>Reset</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
