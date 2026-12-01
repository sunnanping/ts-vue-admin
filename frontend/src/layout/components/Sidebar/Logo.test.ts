import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Logo from '@/layout/components/Sidebar/Logo.vue'

describe('layout/components/Sidebar/Logo', () => {
  it('renders app title', () => {
    const wrapper = mount(Logo)
    expect(wrapper.find('.logo-container .title').text()).toBe('Vue Admin')
  })
})
