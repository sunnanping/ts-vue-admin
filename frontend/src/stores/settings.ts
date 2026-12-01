import { ref } from 'vue'
import { defineStore } from 'pinia'
import defaultSettings from '@/settings'

export const useSettingsStore = defineStore('settings', () => {
  // state 必须以 ref 返回：普通值不进入 pinia state，storeToRefs 拿不到响应式引用
  const fixedHeader = ref(defaultSettings.fixedHeader)
  const sidebarLogo = ref(defaultSettings.sidebarLogo)
  const title = ref(defaultSettings.title)

  return { fixedHeader, sidebarLogo, title }
})
