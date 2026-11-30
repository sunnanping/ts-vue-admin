<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  iconClass: string
  className?: string
}>()

const svgClass = computed(() => {
  return ['svg-icon', props.className || ''].filter(Boolean).join(' ')
})

const symbolId = computed(() => `#icon-${props.iconClass}`)
</script>

<template>
  <svg :class="svgClass" aria-hidden="true">
    <use :xlink:href="symbolId" />
  </svg>
</template>

<style lang="scss" scoped>
.svg-icon {
  width: 1em;
  height: 1em;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}
</style>
