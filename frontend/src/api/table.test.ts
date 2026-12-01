import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockRequest } = vi.hoisted(() => ({
  mockRequest: vi.fn((config: unknown) => config)
}))

vi.mock('@/utils/request', () => ({
  default: mockRequest
}))

import { list } from '@/api/table'

describe('api/table', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET /table/list with page & limit params', () => {
    list({ page: 2, limit: 10 })
    expect(mockRequest).toHaveBeenCalledWith({
      url: '/table/list',
      method: 'get',
      params: { page: 2, limit: 10 }
    })
  })
})
