import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Cookies from 'js-cookie'
import Layout from '@/layout/index.vue'
import { useAppStore } from '@/stores/app'
import { useSettingsStore } from '@/stores/settings'

const stubs = {
  Sidebar: true,
  Navbar: true,
  AppMain: true,
  'svg-icon': true
}

function mountLayout() {
  const pinia = createPinia()
  setActivePinia(pinia)
  return mount(Layout, { global: { stubs, plugins: [pinia] } })
}

describe('layout/index', () => {
  beforeEach(() => {
    // jsdom cookie 跨测试持久化：closeSideBar 会写 sidebarStatus，必须清理
    Cookies.remove('sidebarStatus')
    // 桌面宽度，避免 useResize 触发 mobile 分支
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1200 })
  })

  it('openSidebar class applied when sidebar opened (desktop)', () => {
    const wrapper = mountLayout()
    const appWrapper = wrapper.find('.app-wrapper')
    expect(appWrapper.classes()).toContain('openSidebar')
    expect(appWrapper.classes()).not.toContain('hideSidebar')
    expect(appWrapper.classes()).not.toContain('mobile')
  })

  it('no drawer-bg on desktop', () => {
    const wrapper = mountLayout()
    expect(wrapper.find('.drawer-bg').exists()).toBe(false)
  })

  it('hideSidebar class applied when sidebar closed', async () => {
    const wrapper = mountLayout()
    const appStore = useAppStore()
    appStore.closeSideBar(true)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.app-wrapper').classes()).toContain('hideSidebar')
    expect(wrapper.find('.app-wrapper').classes()).not.toContain('openSidebar')
  })

  it('withoutAnimation class reflects sidebar state', async () => {
    const wrapper = mountLayout()
    const appStore = useAppStore()
    appStore.closeSideBar(true)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.app-wrapper').classes()).toContain('withoutAnimation')
  })

  it('mobile + opened shows drawer-bg and click closes sidebar', async () => {
    const wrapper = mountLayout()
    const appStore = useAppStore()
    appStore.toggleDevice('mobile')
    await wrapper.vm.$nextTick()
    const drawer = wrapper.find('.drawer-bg')
    expect(drawer.exists()).toBe(true)
    expect(wrapper.find('.app-wrapper').classes()).toContain('mobile')
    await drawer.trigger('click')
    expect(appStore.sidebar.opened).toBe(false)
  })

  it('fixed-header class rendered when settings.fixedHeader=true', async () => {
    const wrapper = mountLayout()
    const settingsStore = useSettingsStore()
    // setup store 返回的普通值不可 $patch，但通过响应式 store 代理直接赋值可触发更新
    ;(settingsStore as unknown as { fixedHeader: boolean }).fixedHeader = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.fixed-header').exists()).toBe(true)
  })

  it('no fixed-header when settings.fixedHeader=false (default)', () => {
    const wrapper = mountLayout()
    expect(wrapper.find('.fixed-header').exists()).toBe(false)
  })
})
