import { describe, it, expect, beforeEach } from 'vitest'
import Cookies from 'js-cookie'
import { createPinia, setActivePinia } from 'pinia'
import { useAppStore } from '@/stores/app'

describe('stores/app', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    Cookies.remove('sidebarStatus')
  })

  describe('initial state', () => {
    it('sidebar.opened defaults to true when no cookie', () => {
      const store = useAppStore()
      expect(store.sidebar.opened).toBe(true)
      expect(store.sidebar.withoutAnimation).toBe(false)
    })

    it('sidebar.opened restores from cookie 1', () => {
      Cookies.set('sidebarStatus', '1')
      // 重建 store 才能读到 cookie（store 在 defineStore 时执行 Cookies.get）
      // 但 defineStore 是闭包惰性初始化，所以需要 reset pinia
      setActivePinia(createPinia())
      const store = useAppStore()
      expect(store.sidebar.opened).toBe(true)
    })

    it('sidebar.opened restores from cookie 0', () => {
      Cookies.set('sidebarStatus', '0')
      setActivePinia(createPinia())
      const store = useAppStore()
      expect(store.sidebar.opened).toBe(false)
    })

    it('device defaults to desktop', () => {
      const store = useAppStore()
      expect(store.device).toBe('desktop')
    })
  })

  describe('toggleSideBar', () => {
    it('true → false + cookie 0', () => {
      const store = useAppStore()
      store.toggleSideBar()
      expect(store.sidebar.opened).toBe(false)
      expect(store.sidebar.withoutAnimation).toBe(false)
      expect(Cookies.get('sidebarStatus')).toBe('0')
    })

    it('false → true + cookie 1', () => {
      Cookies.set('sidebarStatus', '0')
      setActivePinia(createPinia())
      const store = useAppStore()
      store.toggleSideBar()
      expect(store.sidebar.opened).toBe(true)
      expect(Cookies.get('sidebarStatus')).toBe('1')
    })
  })

  describe('closeSideBar', () => {
    it('sets opened=false + cookie 0 + preserves withoutAnimation=true', () => {
      const store = useAppStore()
      store.closeSideBar(true)
      expect(store.sidebar.opened).toBe(false)
      expect(store.sidebar.withoutAnimation).toBe(true)
      expect(Cookies.get('sidebarStatus')).toBe('0')
    })

    it('withoutAnimation=false when explicitly passed', () => {
      const store = useAppStore()
      store.closeSideBar(false)
      expect(store.sidebar.withoutAnimation).toBe(false)
    })
  })

  describe('toggleDevice', () => {
    it('desktop ↔ mobile', () => {
      const store = useAppStore()
      store.toggleDevice('mobile')
      expect(store.device).toBe('mobile')
      store.toggleDevice('desktop')
      expect(store.device).toBe('desktop')
    })
  })
})
