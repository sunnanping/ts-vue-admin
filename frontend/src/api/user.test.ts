import { describe, it, expect, vi, beforeEach } from 'vitest'

// vi.mock factory is hoisted to file top — must NOT reference non-hoisted vars
// Use vi.hoisted to lift the mockRequest into the hoisted scope
const { mockRequest } = vi.hoisted(() => ({
  mockRequest: vi.fn((config: unknown) => config)
}))

vi.mock('@/utils/request', () => ({
  default: mockRequest
}))

import { login, getInfo, logout } from '@/api/user'

describe('api/user', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('login', () => {
    it('POST /user/login with username and password', () => {
      login({ username: 'admin', password: '111111' })
      expect(mockRequest).toHaveBeenCalledWith({
        url: '/user/login',
        method: 'post',
        data: { username: 'admin', password: '111111' }
      })
    })
  })

  describe('getInfo', () => {
    it('GET /user/info with query token', () => {
      getInfo('admin-token')
      expect(mockRequest).toHaveBeenCalledWith({
        url: '/user/info',
        method: 'get',
        params: { token: 'admin-token' }
      })
    })
  })

  describe('logout', () => {
    it('POST /user/logout with no body', () => {
      logout()
      expect(mockRequest).toHaveBeenCalledWith({
        url: '/user/logout',
        method: 'post'
      })
      const lastCall = mockRequest.mock.calls[0][0] as { data?: unknown }
      expect(lastCall.data).toBeUndefined()
    })
  })
})
