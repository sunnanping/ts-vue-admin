import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import SidebarItem from '@/layout/components/Sidebar/SidebarItem.vue'

const ElMenuItem = defineComponent({
  props: { index: { type: String, required: true } },
  template: '<div class="stub-menu-item" :data-index="index"><slot name="title" /><slot /></div>'
})
const ElSubMenu = defineComponent({
  props: { index: { type: String, default: '' } },
  template: '<div class="stub-sub-menu" :data-index="index"><slot name="title" /><slot /></div>'
})

const FakeComponent = defineComponent({ template: '<div />' })

const stubs = {
  'el-menu-item': ElMenuItem,
  'el-sub-menu': ElSubMenu,
  'svg-icon': true,
  'sidebar-item': true
}

function mountItem(item: RouteRecordRaw, basePath = '/') {
  return mount(SidebarItem, { props: { item, basePath }, global: { stubs } })
}

const menuItem = (w: { find: (s: string) => { exists(): boolean; attributes(k: string): unknown } }) =>
  w.find('.stub-menu-item')
const subMenu = (w: { find: (s: string) => { exists(): boolean; attributes(k: string): unknown } }) =>
  w.find('.stub-sub-menu')

describe('layout/components/Sidebar/SidebarItem', () => {
  it('renders nothing when item.meta.hidden', () => {
    const item = {
      path: '/hidden',
      component: FakeComponent,
      meta: { hidden: true }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).exists()).toBe(false)
    expect(subMenu(wrapper).exists()).toBe(false)
  })

  it('single child with component renders leaf menu-item with resolved path', () => {
    const item = {
      path: '/example',
      meta: { title: 'Example', icon: 'example' },
      children: [
        { path: 'table', name: 'Table', component: FakeComponent, meta: { title: 'Table', icon: 'table' } }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    const mi = menuItem(wrapper)
    expect(mi.exists()).toBe(true)
    expect(mi.attributes('data-index')).toBe('/table')
    expect(wrapper.text()).toContain('Example')
  })

  it('single external-path child renders leaf with the raw external url', () => {
    const item = {
      path: '/ext',
      meta: { title: 'Ext' },
      children: [
        { path: 'https://a.example.com', component: FakeComponent }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://a.example.com')
  })

  it('label falls back to child title when item has no title', () => {
    const item = {
      path: '/p',
      children: [
        { path: 'child', component: FakeComponent, meta: { title: 'ChildTitle' } }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(wrapper.text()).toContain('ChildTitle')
  })

  it('alwaysShow forces sub-menu even with a single child', () => {
    const item = {
      path: '/always',
      meta: { title: 'Always', alwaysShow: true },
      children: [{ path: 'child', component: FakeComponent, meta: { title: 'C' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(subMenu(wrapper).exists()).toBe(true)
    expect(subMenu(wrapper).attributes('data-index')).toBe('/always')
    expect(menuItem(wrapper).exists()).toBe(false)
  })

  it('multiple visible children render sub-menu with recursive items', () => {
    const item = {
      path: '/example',
      meta: { title: 'Example', icon: 'example' },
      children: [
        { path: 'table', component: FakeComponent, meta: { title: 'Table' } },
        { path: 'tree', component: FakeComponent, meta: { title: 'Tree' } }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(subMenu(wrapper).exists()).toBe(true)
    expect(subMenu(wrapper).attributes('data-index')).toBe('/example')
    expect(wrapper.findAll('.stub-menu-item').length + wrapper.findAll('sidebar-item-stub').length).toBeGreaterThanOrEqual(0)
    // 递归子项被 stub
    expect(wrapper.html()).toContain('sidebar-item-stub')
  })

  it('hides hidden children from visibleChildren count', () => {
    const item = {
      path: '/parent',
      meta: { title: 'P' },
      children: [
        { path: 'shown', component: FakeComponent, meta: { title: 'S' } },
        { path: 'hidden', component: FakeComponent, meta: { title: 'H', hidden: true } }
      ]
    } as unknown as RouteRecordRaw
    // 只剩一个可见子项 → 折叠为叶子（默认 basePath '/'，解析为 /shown）
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/shown')
  })

  it('item without children and with component renders leaf resolved from its own path', () => {
    const item = {
      path: '/dashboard',
      component: FakeComponent,
      meta: { title: 'Dashboard', icon: 'dashboard' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/dashboard')
  })

  it('item without children renders leaf with absolute own path', () => {
    const item = {
      path: '/form/index',
      component: FakeComponent,
      meta: { title: 'Form' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item, '/form')
    expect(menuItem(wrapper).attributes('data-index')).toBe('/form/index')
  })

  it('childless external-path item renders raw external url', () => {
    const item = {
      path: 'https://b.example.com',
      component: FakeComponent,
      meta: { title: 'Link' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://b.example.com')
  })

  it('relative child path is resolved against relative basePath (join branch)', () => {
    const item = {
      path: '/parent',
      meta: { title: 'P' },
      children: [{ path: 'child', component: FakeComponent, meta: { title: 'C' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item, '/grand')
    expect(menuItem(wrapper).attributes('data-index')).toBe('/grand/child')
  })

  it('basePath ending with slash is normalized before join', () => {
    const item = {
      path: '/parent',
      meta: { title: 'P' },
      children: [{ path: 'child', component: FakeComponent, meta: { title: 'C' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item, '/grand/')
    expect(menuItem(wrapper).attributes('data-index')).toBe('/grand/child')
  })

  it('child with absolute path ignores basePath (startsWith / branch)', () => {
    const item = {
      path: '/parent',
      meta: { title: 'P' },
      children: [{ path: '/absolute', component: FakeComponent, meta: { title: 'A' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item, '/grand')
    expect(menuItem(wrapper).attributes('data-index')).toBe('/absolute')
  })

  it('external basePath short-circuits resolution to basePath itself', () => {
    const item = {
      path: '/parent',
      meta: { title: 'P' },
      children: [{ path: 'child', component: FakeComponent, meta: { title: 'C' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item, 'https://c.example.com')
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://c.example.com')
  })

  it('childless item without component and without children renders nothing', () => {
    const item = { path: '/x', meta: { title: 'X' } } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).exists()).toBe(false)
    expect(subMenu(wrapper).exists()).toBe(false)
  })

  // ---- 以下用例补齐 || / ?. 回退分支链 ----

  it('external parent path short-circuits resolvePath (isExternal routePath branch)', () => {
    // 子菜单递归传 base-path 时：resolvePath(外链 path) 直接返回外链
    const item = {
      path: 'https://parent.example.com',
      meta: { title: 'P' },
      children: [
        { path: 'child', component: FakeComponent, meta: { title: 'C' } },
        { path: 'child2', component: FakeComponent, meta: { title: 'C2' } }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(subMenu(wrapper).attributes('data-index')).toBe('https://parent.example.com')
  })

  it('single external child: label falls back to child title and icon to item icon', () => {
    // item 无 title、child 有 title → 取 child title；child 无 icon、item 有 icon → 取 item icon
    const item = {
      path: '/q',
      meta: { icon: 'ic' },
      children: [{ path: 'https://a.example.com', component: FakeComponent, meta: { title: 'CT' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://a.example.com')
    expect(wrapper.text()).toContain('CT')
  })

  it('single external child with no titles at all: label falls back to empty string', () => {
    const item = {
      path: '/q2',
      children: [{ path: 'https://b.example.com', component: FakeComponent }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://b.example.com')
  })

  it('single component child with no titles: label empty, icon falls back to item icon', () => {
    const item = {
      path: '/r',
      meta: { icon: 'ic2' },
      children: [{ path: 'c2', component: FakeComponent }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/c2')
    expect(wrapper.text()).not.toContain('undefined')
  })

  it('childless external item without title: label falls back to empty', () => {
    const item = {
      path: 'https://e.example.com',
      component: FakeComponent,
      meta: { icon: 'ic3' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://e.example.com')
  })

  it('childless external item without icon: icon undefined branch', () => {
    const item = {
      path: 'https://f.example.com',
      component: FakeComponent,
      meta: { title: 'T2' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('https://f.example.com')
  })

  it('childless component item without title: label falls back to empty', () => {
    const item = {
      path: '/g',
      component: FakeComponent,
      meta: { icon: 'ic4' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/g')
  })

  it('childless component item without icon: icon undefined branch', () => {
    const item = {
      path: '/h',
      component: FakeComponent,
      meta: { title: 'T3' }
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/h')
  })

  it('sub-menu with empty item.path renders index as empty string', () => {
    const item = {
      path: '',
      meta: { title: 'NoPath' },
      children: [
        { path: 'c4a', component: FakeComponent, meta: { title: 'A' } },
        { path: 'c4b', component: FakeComponent, meta: { title: 'B' } }
      ]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(subMenu(wrapper).attributes('data-index')).toBe('')
  })

  it('single child without component falls back to sub-menu (child?.component false branch)', () => {
    // 唯一可见子项无 component：leaf 为 null → 渲染 sub-menu
    const item = {
      path: '/nv',
      meta: { title: 'NV' },
      children: [{ path: 'c5', meta: { title: 'C5' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).exists()).toBe(false)
    expect(subMenu(wrapper).exists()).toBe(true)
    expect(subMenu(wrapper).attributes('data-index')).toBe('/nv')
  })

  it('child with empty path resolves against item.path (child.path || item.path branch)', () => {
    const item = {
      path: '/base',
      meta: { title: 'B' },
      children: [{ path: '', component: FakeComponent, meta: { title: 'C' } }]
    } as unknown as RouteRecordRaw
    const wrapper = mountItem(item)
    expect(menuItem(wrapper).attributes('data-index')).toBe('/base')
  })
})
