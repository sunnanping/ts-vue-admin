import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'

const h = vi.hoisted(() => ({
  list: vi.fn(() =>
    Promise.resolve({
      code: 20000,
      data: {
        total: 2,
        items: [
          { id: 1, date: '2026-01-01', name: 'A', address: 'Addr A' },
          { id: 2, date: '2026-01-02', name: 'B', address: 'Addr B' }
        ]
      }
    })
  )
}))

vi.mock('@/api/table', () => ({
  list: h.list
}))

import Table from '@/views/table/index.vue'

const ElTableStub = defineComponent({
  props: { data: { type: Array, default: () => [] } },
  template: '<div class="stub-el-table"><slot /></div>'
})
const ElPaginationStub = defineComponent({
  props: { total: { type: Number, default: 0 } },
  emits: ['current-change'],
  template: '<div class="stub-el-pagination" />'
})

const stubs = {
  'el-table': ElTableStub,
  'el-table-column': true,
  'el-pagination': ElPaginationStub
}

describe('views/table', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches list on mount and binds data/total', async () => {
    const wrapper = mount(Table, {
      global: { stubs, directives: { loading: {} } }
    })
    await flushPromises()
    expect(h.list).toHaveBeenCalledWith({ page: 1, limit: 10 })
    expect(wrapper.findComponent(ElTableStub).props('data')).toHaveLength(2)
    expect(wrapper.findComponent(ElPaginationStub).props('total')).toBe(2)
  })

  it('pagination current-change refetches with new page', async () => {
    const wrapper = mount(Table, {
      global: { stubs, directives: { loading: {} } }
    })
    await flushPromises()
    wrapper.findComponent(ElPaginationStub).vm.$emit('current-change', 3)
    await flushPromises()
    expect(h.list).toHaveBeenLastCalledWith({ page: 3, limit: 10 })
  })
})
