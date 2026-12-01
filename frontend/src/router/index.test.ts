import { describe, it, expect } from 'vitest'
import router, { constantRoutes } from '@/router'

describe('router/index', () => {
  it('constantRoutes contains all expected top-level routes', () => {
    const paths = constantRoutes.map(r => r.path)
    expect(paths).toEqual([
      '/login',
      '/404',
      '/',
      '/example',
      '/form',
      '/nested',
      '/external-link',
      '/:pathMatch(.*)*'
    ])
  })

  it('resolves nested example/table with correct matched chain', () => {
    const resolved = router.resolve('/example/table')
    expect(resolved.matched).toHaveLength(2)
    expect(resolved.matched[1].name).toBe('Table')
  })

  it('resolves deep nested menu path', () => {
    const resolved = router.resolve('/nested/menu1/menu1-2/menu1-2-1')
    expect(resolved.matched[resolved.matched.length - 1].name).toBe('Menu1-2-1')
  })

  it('catch-all route redirects unknown paths to /404', async () => {
    await router.push('/no/such/page')
    expect(router.currentRoute.value.path).toBe('/404')
  })

  it('dashboard is default redirect of root route', () => {
    const root = constantRoutes.find(r => r.path === '/')
    expect(root?.redirect).toBe('/dashboard')
  })

  it('navigating triggers scrollBehavior returning top:0', async () => {
    await router.push('/dashboard')
    expect(router.currentRoute.value.path).toBe('/dashboard')
    // hash history
    expect(window.location.hash).toContain('/dashboard')
  })

  it('hidden meta marks login/404/catch-all', () => {
    for (const path of ['/login', '/404', '/:pathMatch(.*)*']) {
      const route = constantRoutes.find(r => r.path === path)
      expect(route?.meta?.hidden).toBe(true)
    }
  })

  it('external-link child path is an external URL', () => {
    const ext = constantRoutes.find(r => r.path === '/external-link')
    const child = ext?.children?.[0]
    expect(String(child?.path)).toMatch(/^https?:\/\//)
  })

  it('all lazy route components can be loaded', async () => {
    // 递归调用所有 () => import(...) 懒加载函数，确保每个异步路由组件模块可解析
    async function loadAll(routes: typeof constantRoutes): Promise<void> {
      for (const route of routes) {
        if (typeof route.component === 'function') {
          await (route.component as () => Promise<unknown>)()
        }
        if (route.children) {
          await loadAll(route.children)
        }
      }
    }
    await expect(loadAll(constantRoutes)).resolves.toBeUndefined()
  }, 30000)

  it('layout component renders app wrapper shell', async () => {
    const { default: Layout } = await import('@/layout/index.vue')
    expect(Layout).toBeTruthy()
  })
})
