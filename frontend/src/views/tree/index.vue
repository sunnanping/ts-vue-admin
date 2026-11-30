<script setup lang="ts">
const props = {
  data: [
    {
      label: 'Technology',
      children: [
        { label: 'CPU', children: [{ label: 'Monkey D. Luffy' }, { label: 'Roronoa Zoro' }] },
        { label: 'Hard Drive', children: [{ label: 'Nami' }, { label: 'Sanji' }] },
        { label: 'AMD Motherboards' }
      ]
    },
    {
      label: 'Monster',
      children: [
        { label: 'Ning Cheng' },
        { label: 'Succubus' },
        { label: 'Lilith' },
        { label: 'Chuck Norris' },
        { label: 'Oedipus' }
      ]
    }
  ]
}
</script>

<template>
  <div class="app-container">
    <el-tree
      :data="props.data"
      :props="{ children: 'children', label: 'label' }"
      default-expand-all
      :expand-on-click-node="false"
    />
  </div>
</template>
