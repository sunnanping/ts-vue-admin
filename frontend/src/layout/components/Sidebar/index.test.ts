import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'

const h = vi.hoisted(() => ({
  currentPath: '/dashboard',
  push: vi.fn(() => Promise.resolve())
}))

vi.mock('vue-router', async importOriginal => {
  const actual = await importOriginal<typeof import('vue-router')>()
  return {
    ...actual,
    useRouter: () => ({
      currentRoute: ref({ path: h.currentPath }),
      push: h.push
    })
  }
})

import Sidebar from '@/layout/components/Sidebar/index.vue'
import { useSettingsStore } from '@/stores/settings'

const ElMenuStub = defineComponent({
  name: 'ElMenuStub',
  emits: ['select'],
  template: '<div class="stub-el-menu"><slot /></div>'
})

const stubs = {
  'el-menu': ElMenuStub,
  'svg-icon': true,
  'sidebar-item': true
}

async function select(index: string) {
  const wrapper = mount(Sidebar, {
    global: { stubs, plugins: [createTestingPinia()], mocks: { $route: { path: h.currentPath } } }
  })
  wrapper.findComponent(ElMenuStub).vm.$emit('select', index)
  await flushPromises()
  return wrapper
}

describe('layout/components/Sidebar/index', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    h.currentPath = '/dashboard'
    h.push.mockImplementation(() => Promise.resolve())
  })

  it('renders sidebar container without logo when sidebarLogo=false', () => {
    const wrapper = mount(Sidebar, {
      global: { stubs, plugins: [createTestingPinia()], mocks: { $route: { path: h.currentPath } } }
    })
    expect(wrapper.find('.sidebar-container').exists()).toBe(true)
    expect(wrapper.find('.logo-container').exists()).toBe(false)
  })

  it('renders logo container when sidebarLogo=true', async () => {
    // createTestingPinia 的 initialState 对 setup store 的普通值无效，用真实 pinia 直接赋值
    const pinia = createPinia()
    setActivePinia(pinia)
    ;(useSettingsStore() as unknown as { sidebarLogo: boolean }).sidebarLogo = true
    const wrapper = mount(Sidebar, {
      global: { stubs, plugins: [pinia], mocks: { $route: { path: h.currentPath } } }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.logo-container').exists()).toBe(true)
    expect(wrapper.find('.logo-container .title').text()).toBe('Vue Admin')
  })

  it('handleSelect external http index opens new tab and skips router.push', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    await select('https://ext.example.com')
    expect(openSpy).toHaveBeenCalledWith('https://ext.example.com', '_blank', 'noopener,noreferrer')
    expect(h.push).not.toHaveBeenCalled()
    openSpy.mockRestore()
  })

  it('handleSelect internal index pushes route', async () => {
    await select('/example/table')
    expect(h.push).toHaveBeenCalledWith('/example/table')
  })

  it('handleSelect same-path index skips push', async () => {
    await select('/dashboard')
    expect(h.push).not.toHaveBeenCalled()
  })

  it('handleSelect swallows router.push rejection (duplicate navigation)', async () => {
    h.currentPath = '/other'
    h.push.mockImplementationOnce(() => Promise.reject(new Error('duplicate nav')))
    const wrapper = mount(Sidebar, {
      global: { stubs, plugins: [createTestingPinia()], mocks: { $route: { path: h.currentPath } } }
    })
    wrapper.findComponent(ElMenuStub).vm.$emit('select', '/example')
    // 未处理的 promise rejection 会导致 vitest 失败——此处只要不抛出即通过
    await flushPromises()
    expect(h.push).toHaveBeenCalledWith('/example')
  })
})
