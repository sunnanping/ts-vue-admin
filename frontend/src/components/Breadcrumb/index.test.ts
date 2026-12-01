import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import type { RouteRecordRaw } from 'vue-router'

const h = vi.hoisted(() => ({ matched: [] as RouteRecordRaw[] }))

// mock useRoute，其余 vue-router 能力保持真实实现
vi.mock('vue-router', async importOriginal => {
  const actual = await importOriginal<typeof import('vue-router')>()
  return {
    ...actual,
    useRoute: () => ({ matched: h.matched })
  }
})

import Breadcrumb from '@/components/Breadcrumb/index.vue'

function makeRoute(path: string, title?: string): RouteRecordRaw {
  return {
    path,
    component: () => Promise.resolve({ template: '<div/>' }),
    meta: title ? { title } : {}
  } as RouteRecordRaw
}

const stubs = {
  'el-breadcrumb': { template: '<div class="stub-breadcrumb"><slot /></div>' },
  'el-breadcrumb-item': {
    props: ['separator'],
    template: '<div class="stub-bc-item"><slot /></div>'
  },
  'transition-group': { template: '<div class="stub-group"><slot /></div>' },
  RouterLink: {
    props: ['to'],
    template: '<a class="stub-router-link" :data-to="JSON.stringify(to)"><slot /></a>'
  }
}

function mountBreadcrumb() {
  return mount(Breadcrumb, { global: { stubs } })
}

describe('components/Breadcrumb', () => {
  it('filters out routes without title, with noRedirect, or without meta', () => {
    h.matched = [
      { path: '/a', component: () => Promise.resolve({}) } as RouteRecordRaw, // 无 meta
      makeRoute('/b', 'noRedirect'), // noRedirect
      { path: '/c', component: () => Promise.resolve({}), meta: {} } as RouteRecordRaw, // 无 title
      makeRoute('/d', 'Real')
    ]
    const wrapper = mountBreadcrumb()
    expect(wrapper.findAll('.stub-bc-item')).toHaveLength(1)
    expect(wrapper.text()).toContain('Real')
  })

  it('last item renders as non-redirectable span', () => {
    h.matched = [makeRoute('/a', 'A'), makeRoute('/a/b', 'B')]
    const wrapper = mountBreadcrumb()
    const items = wrapper.findAll('.stub-bc-item')
    expect(items[0].find('.stub-router-link').exists()).toBe(true)
    const last = items[1]
    expect(last.find('.no-redirect').exists()).toBe(true)
    expect(last.find('.no-redirect').text()).toBe('B')
  })

  it('non-last internal item renders router-link with path target', () => {
    h.matched = [makeRoute('/example', 'Example'), makeRoute('/example/table', 'Table')]
    const wrapper = mountBreadcrumb()
    const link = wrapper.find('.stub-router-link')
    expect(link.exists()).toBe(true)
    expect(JSON.parse(link.attributes('data-to')!)).toEqual({ path: '/example' })
  })

  it('non-last external http path renders anchor with href', () => {
    h.matched = [
      makeRoute('https://ext.example.com', 'External'),
      makeRoute('/home', 'Home')
    ]
    const wrapper = mountBreadcrumb()
    const anchor = wrapper.find('a[target="_blank"]')
    expect(anchor.exists()).toBe(true)
    expect(anchor.attributes('href')).toBe('https://ext.example.com')
  })

  it('non-last item with empty path falls back to plain span', () => {
    h.matched = [makeRoute('', 'NoPath'), makeRoute('/home', 'Home')]
    const wrapper = mountBreadcrumb()
    const items = wrapper.findAll('.stub-bc-item')
    expect(items[0].find('.stub-router-link').exists()).toBe(false)
    expect(items[0].find('a[target="_blank"]').exists()).toBe(false)
    expect(items[0].text()).toBe('NoPath')
  })

  it('isLink rejects empty path', () => {
    h.matched = [makeRoute('', 'NoPath'), makeRoute('/home', 'Home')]
    const wrapper = mountBreadcrumb()
    // 空路径且非最后项 → 不渲染任何链接（isLink false 分支）
    expect(wrapper.findAll('.stub-bc-item')[0].find('a').exists()).toBe(false)
  })
})
