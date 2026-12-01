import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Cookies from 'js-cookie'
import { useResize } from '@/layout/composables/useResize'
import { useAppStore } from '@/stores/app'

const MOBILE = 800
const DESKTOP = 1200

function setWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
}

// document.hidden 在 jsdom 中是原型 getter：用可配置的自有属性覆盖，测试后删除还原
function setHidden(value: boolean) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
}

const TestComp = {
  template: '<div />',
  setup() {
    return useResize()
  }
}

describe('layout/composables/useResize', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    // jsdom cookie 跨测试持久化：closeSideBar 会写 sidebarStatus，必须清理
    Cookies.remove('sidebarStatus')
    setWidth(DESKTOP)
    setHidden(false)
  })

  afterEach(() => {
    // 删除自有 hidden 覆盖，还原原型 getter
    delete (document as unknown as { hidden?: boolean }).hidden
  })

  it('desktop width: device stays desktop, sidebar untouched', () => {
    const wrapper = mount(TestComp)
    const store = useAppStore()
    expect(store.device).toBe('desktop')
    expect(store.sidebar.opened).toBe(true)
    wrapper.unmount()
  })

  it('mobile width: toggles device to mobile and closes sidebar with animation', () => {
    setWidth(MOBILE)
    const wrapper = mount(TestComp)
    const store = useAppStore()
    expect(store.device).toBe('mobile')
    expect(store.sidebar.opened).toBe(false)
    expect(store.sidebar.withoutAnimation).toBe(true)
    wrapper.unmount()
  })

  it('document.hidden: resize handler skipped entirely', () => {
    setHidden(true)
    setWidth(MOBILE)
    const wrapper = mount(TestComp)
    const store = useAppStore()
    expect(store.device).toBe('desktop')
    expect(store.sidebar.opened).toBe(true)
    wrapper.unmount()
  })

  it('listening resize event switches device when window shrinks', () => {
    const wrapper = mount(TestComp)
    const store = useAppStore()
    expect(store.device).toBe('desktop')
    setWidth(MOBILE)
    window.dispatchEvent(new Event('resize'))
    expect(store.device).toBe('mobile')
    wrapper.unmount()
  })

  it('removes resize listener after unmount', () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(TestComp)
    expect(addSpy).toHaveBeenCalledWith('resize', expect.any(Function))
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('resize', addSpy.mock.calls[0][1])
    setWidth(MOBILE)
    window.dispatchEvent(new Event('resize'))
    const store = useAppStore()
    expect(store.device).toBe('desktop')
    addSpy.mockRestore()
    removeSpy.mockRestore()
  })
})
