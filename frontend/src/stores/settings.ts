import { defineStore } from 'pinia'
import defaultSettings from '@/settings'

export const useSettingsStore = defineStore('settings', () => {
  const fixedHeader = defaultSettings.fixedHeader
  const sidebarLogo = defaultSettings.sidebarLogo
  const title = defaultSettings.title

  return { fixedHeader, sidebarLogo, title }
})
