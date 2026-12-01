import { describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import defaultSettings from '@/settings'

describe('stores/settings', () => {
  it('exposes defaults from src/settings.ts', () => {
    setActivePinia(createPinia())
    const store = useSettingsStore()
    expect(store.fixedHeader).toBe(defaultSettings.fixedHeader)
    expect(store.sidebarLogo).toBe(defaultSettings.sidebarLogo)
    expect(store.title).toBe(defaultSettings.title)
    expect(store.fixedHeader).toBe(false)
    expect(store.sidebarLogo).toBe(false)
    expect(store.title).toBe('Vue Admin Template')
  })
})
