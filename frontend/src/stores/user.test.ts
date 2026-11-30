import { describe, it, expect, beforeEach, vi } from 'vitest'
import Cookies from 'js-cookie'
import { createPinia, setActivePinia } from 'pinia'

// vi.mock factory is hoisted — use vi.hoisted to lift mock variables too
const { mockApiLogin, mockApiLogout, mockApiGetInfo } = vi.hoisted(() => ({
  mockApiLogin: vi.fn(),
  mockApiLogout: vi.fn(),
  mockApiGetInfo: vi.fn()
}))

vi.mock('@/api/user', () => ({
  login: (data: unknown) => mockApiLogin(data),
  logout: () => mockApiLogout(),
  getInfo: (token: string) => mockApiGetInfo(token)
}))

import { useUserStore } from '@/stores/user'

describe('stores/user', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    Cookies.remove('vue_admin_template_token')
  })

  it('initial token from cookie or empty string', () => {
    const store = useUserStore()
    expect(store.token).toBe('')
    expect(store.name).toBe('')
    expect(store.avatar).toBe('')
  })

  it('login sets token in store + cookie + trims username', async () => {
    mockApiLogin.mockResolvedValueOnce({
      code: 20000,
      data: { token: 'admin-token' }
    })
    const store = useUserStore()
    await store.login({ username: '  admin  ', password: '111111' })

    expect(mockApiLogin).toHaveBeenCalledWith({ username: 'admin', password: '111111' })
    expect(store.token).toBe('admin-token')
    expect(Cookies.get('vue_admin_template_token')).toBe('admin-token')
  })

  it('getInfo populates name + avatar', async () => {
    mockApiLogin.mockResolvedValueOnce({ code: 20000, data: { token: 'admin-token' } })
    mockApiGetInfo.mockResolvedValueOnce({
      code: 20000,
      data: { name: 'Super Admin', avatar: 'https://example.com/avatar.png' }
    })
    const store = useUserStore()
    await store.login({ username: 'admin', password: '111111' })
    await store.getInfo()

    expect(mockApiGetInfo).toHaveBeenCalledWith('admin-token')
    expect(store.name).toBe('Super Admin')
    expect(store.avatar).toBe('https://example.com/avatar.png')
  })

  it('getInfo throws when backend returns empty data', async () => {
    mockApiLogin.mockResolvedValueOnce({ code: 20000, data: { token: 'admin-token' } })
    mockApiGetInfo.mockResolvedValueOnce({ code: 50008, data: null })
    const store = useUserStore()
    await store.login({ username: 'admin', password: '111111' })

    await expect(store.getInfo()).rejects.toThrow(/Verification failed/)
  })

  it('logout calls api + clears cookie + clears store', async () => {
    mockApiLogin.mockResolvedValueOnce({ code: 20000, data: { token: 'admin-token' } })
    mockApiLogout.mockResolvedValueOnce({ code: 20000, data: null })
    const store = useUserStore()
    await store.login({ username: 'admin', password: '111111' })
    await store.logout()

    expect(mockApiLogout).toHaveBeenCalled()
    expect(store.token).toBe('')
    expect(store.name).toBe('')
    expect(store.avatar).toBe('')
    expect(Cookies.get('vue_admin_template_token')).toBeUndefined()
  })

  it('resetToken clears everything without calling api', async () => {
    mockApiLogin.mockResolvedValueOnce({ code: 20000, data: { token: 'admin-token' } })
    const store = useUserStore()
    await store.login({ username: 'admin', password: '111111' })
    store.name = 'Super Admin'
    store.avatar = 'https://example.com/a.png'
    store.resetToken()

    expect(mockApiLogout).not.toHaveBeenCalled()
    expect(store.token).toBe('')
    expect(store.name).toBe('')
    expect(store.avatar).toBe('')
    expect(Cookies.get('vue_admin_template_token')).toBeUndefined()
  })
})
