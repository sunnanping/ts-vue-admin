import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHashHistory } from 'vue-router'
import AppMain from '@/layout/components/AppMain.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: { template: '<div class="page-home">Home</div>' } }
  ]
})

describe('layout/components/AppMain', () => {
  it('renders RouterView with keep-alive transition wrapper', async () => {
    router.push('/')
    await router.isReady()
    const wrapper = mount(AppMain, { global: { plugins: [router] } })
    expect(wrapper.find('section.app-main').exists()).toBe(true)
    expect(wrapper.find('.page-home').exists()).toBe(true)
  })
})
