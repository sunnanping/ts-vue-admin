import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---- hoisted mock state（vi.mock 工厂提升到文件顶部，只能引用 vi.hoisted 的变量） ----
const h = vi.hoisted(() => {
  return {
    handlers: {} as Record<string, (v?: unknown) => unknown>,
    // 模拟后端响应：每个测试可覆盖
    next: null as null | ((config: unknown) => Promise<unknown>),
    ElMessage: vi.fn(),
    confirm: vi.fn(),
    resetToken: vi.fn()
  }
})

// 默认模拟 axios 发送：返回 code=20000 成功响应
h.next = (config: unknown) =>
  Promise.resolve({ data: { code: 20000, data: { ok: true } }, config })

vi.mock('element-plus', () => ({
  ElMessage: h.ElMessage,
  ElMessageBox: { confirm: h.confirm }
}))

vi.mock('@/stores/user', () => ({
  useUserStore: () => ({ resetToken: h.resetToken })
}))

// mock axios：捕获 request/response 拦截器，并按拦截器链路手动驱动
// 注意：真实 axios.create() 返回的是可调用实例（service(config)），mock 必须保持可调用
vi.mock('axios', () => {
  const instance = ((config: unknown) =>
    Promise.resolve(config)
      // request interceptor： fulfilled / rejected
      .then((c: unknown) => h.handlers.reqOk(c), (e: unknown) => h.handlers.reqErr(e))
      // 模拟网络传输
      .then((c: unknown) => h.next!(c))
      // response interceptor： fulfilled / rejected
      .then((r: unknown) => h.handlers.resOk(r), (e: unknown) => h.handlers.resErr(e))) as unknown as {
    interceptors: {
      request: { use: (ok: (v?: unknown) => unknown, err: (v?: unknown) => unknown) => void }
      response: { use: (ok: (v?: unknown) => unknown, err: (v?: unknown) => unknown) => void }
    }
  }
  instance.interceptors = {
    request: {
      use: (ok, err) => {
        h.handlers.reqOk = ok
        h.handlers.reqErr = err
      }
    },
    response: {
      use: (ok, err) => {
        h.handlers.resOk = ok
        h.handlers.resErr = err
      }
    }
  }
  return { default: { create: () => instance } }
})

import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import request, { request as typedRequest } from '@/utils/request'

const TOKEN_KEY = 'vue_admin_template_token'

describe('utils/request', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Cookies.remove(TOKEN_KEY)
    h.next = (config: unknown) =>
      Promise.resolve({ data: { code: 20000, data: { ok: true } }, config })
  })

  describe('request interceptor', () => {
    it('passes config with token header to transport', async () => {
      Cookies.set(TOKEN_KEY, 'admin-token')
      const spy = vi.fn((c: unknown) => Promise.resolve({ data: { code: 20000, data: null }, config: c }))
      h.next = spy
      await request({ url: '/ping', headers: {} })
      const config = spy.mock.calls[0][0] as { headers: Record<string, string> }
      expect(config.headers['X-Token']).toBe('admin-token')
    })

    it('omits X-Token header when token missing', async () => {
      const spy = vi.fn((c: unknown) => Promise.resolve({ data: { code: 20000, data: null }, config: c }))
      h.next = spy
      await request({ url: '/ping', headers: {} })
      const config = spy.mock.calls[0][0] as { headers: Record<string, string> }
      expect(config.headers['X-Token']).toBeUndefined()
    })

    it('request interceptor error handler rejects with original error', async () => {
      const boom = new Error('req-fail')
      await expect(Promise.resolve().then(() => h.handlers.reqErr(boom))).rejects.toBe(boom)
    })
  })

  describe('response interceptor — success', () => {
    it('resolves ApiResponse data when code === 20000', async () => {
      const res = await typedRequest<{ ok: boolean }>({ url: '/ping' })
      expect(res.code).toBe(20000)
      expect(res.data).toEqual({ ok: true })
      expect(h.ElMessage).not.toHaveBeenCalled()
    })
  })

  describe('response interceptor — business error', () => {
    it('shows ElMessage and rejects when code !== 20000', async () => {
      h.next = () => Promise.resolve({ data: { code: 50001, message: 'Biz failed' }, config: {} })
      await expect(request({ url: '/ping' })).rejects.toThrow('Biz failed')
      expect(h.ElMessage).toHaveBeenCalledWith({ message: 'Biz failed', type: 'error', duration: 5000 })
      expect(h.confirm).not.toHaveBeenCalled()
    })

    it('falls back to "Error" message when message missing', async () => {
      h.next = () => Promise.resolve({ data: { code: 50002 }, config: {} })
      await expect(request({ url: '/ping' })).rejects.toThrow('Error')
      expect(h.ElMessage).toHaveBeenCalledWith({ message: 'Error', type: 'error', duration: 5000 })
    })
  })

  describe('response interceptor — forced logout (50008/50012/50014)', () => {
    it.each([50008, 50012, 50014])('code %i triggers confirm dialog', async (code) => {
      // location.reload 由 jsdom 原生执行（Not implemented 噪音无害），只断言 resetToken
      h.confirm.mockResolvedValueOnce(true)
      h.next = () => Promise.resolve({ data: { code, message: 'Logged out' }, config: {} })
      await expect(request({ url: '/ping' })).rejects.toThrow('Logged out')
      expect(h.confirm).toHaveBeenCalledTimes(1)
      // flushPromises 让 confirm().then(async () => { resetToken(); reload() }) 执行完
      await flushPromises()
      expect(h.resetToken).toHaveBeenCalled()
    })

    it('does not reset token when user cancels confirm', async () => {
      h.confirm.mockRejectedValueOnce(new Error('cancel'))
      h.next = () => Promise.resolve({ data: { code: 50008, message: 'Logged out' }, config: {} })
      await expect(request({ url: '/ping' })).rejects.toThrow('Logged out')
      await flushPromises()
      expect(h.resetToken).not.toHaveBeenCalled()
    })
  })

  describe('response interceptor — network error', () => {
    it('shows ElMessage with error.message and rejects', async () => {
      h.next = () => Promise.reject(new Error('Network Error'))
      await expect(request({ url: '/ping' })).rejects.toThrow('Network Error')
      expect(h.ElMessage).toHaveBeenCalledWith({ message: 'Network Error', type: 'error', duration: 5000 })
    })
  })
})
