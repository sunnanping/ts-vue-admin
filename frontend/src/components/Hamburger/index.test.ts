import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Hamburger from '@/components/Hamburger/index.vue'
import { useAppStore } from '@/stores/app'

describe('components/Hamburger', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('click toggles sidebar closed and adds is-active class', async () => {
    const wrapper = mount(Hamburger)
    const store = useAppStore()
    expect(store.sidebar.opened).toBe(true)
    expect(wrapper.classes()).not.toContain('is-active')

    await wrapper.trigger('click')
    expect(store.sidebar.opened).toBe(false)
    expect(wrapper.classes()).toContain('is-active')

    await wrapper.trigger('click')
    expect(store.sidebar.opened).toBe(true)
    expect(wrapper.classes()).not.toContain('is-active')
  })
})
