import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const h = vi.hoisted(() => ({
  routePath: '/dashboard',
  push: vi.fn(() => Promise.resolve())
}))

vi.mock('vue-router', async importOriginal => {
  const actual = await importOriginal<typeof import('vue-router')>()
  return {
    ...actual,
    useRoute: () => ({ path: h.routePath }),
    useRouter: () => ({ push: h.push })
  }
})

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  logout: vi.fn(() => Promise.resolve({ code: 20000, data: null })),
  getInfo: vi.fn()
}))

import Navbar from '@/layout/components/Navbar.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const stubs = {
  'svg-icon': true,
  Breadcrumb: true,
  'el-dropdown': { template: '<div class="stub-dropdown"><slot /><slot name="dropdown" /></div>' },
  'el-dropdown-menu': { template: '<div class="stub-dropdown-menu"><slot /></div>' },
  'el-dropdown-item': { template: '<div class="stub-dropdown-item"><slot /></div>' },
  RouterLink: { template: '<a class="stub-router-link"><slot /></a>' }
}

describe('layout/components/Navbar', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    h.routePath = '/dashboard'
    h.push.mockImplementation(() => Promise.resolve())
  })

  it('renders fallback avatar when user.avatar is empty', () => {
    const wrapper = mount(Navbar, { global: { stubs } })
    const img = wrapper.find('img.user-avatar')
    expect(img.attributes('src')).toBe('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
  })

  it('renders user avatar when set', () => {
    const userStore = useUserStore()
    userStore.avatar = 'https://cdn.example.com/me.png'
    const wrapper = mount(Navbar, { global: { stubs } })
    expect(wrapper.find('img.user-avatar').attributes('src')).toBe('https://cdn.example.com/me.png')
  })

  it('hamburger click toggles sidebar', async () => {
    const wrapper = mount(Navbar, { global: { stubs } })
    const appStore = useAppStore()
    expect(appStore.sidebar.opened).toBe(true)
    await wrapper.find('.hamburger-container').trigger('click')
    expect(appStore.sidebar.opened).toBe(false)
    // is-active class 绑定 !sidebar.opened
    expect(wrapper.find('.hamburger-container .hamburger').exists()).toBe(true)
  })

  it('logout navigates to login with redirect param', async () => {
    const userStore = useUserStore()
    userStore.token = 't'
    const wrapper = mount(Navbar, { global: { stubs } })
    const items = wrapper.findAll('.stub-dropdown-item')
    await items[items.length - 1].trigger('click')
    await flushPromises()
    expect(h.push).toHaveBeenCalledWith('/login?redirect=/dashboard')
    expect(userStore.token).toBe('')
  })
})
