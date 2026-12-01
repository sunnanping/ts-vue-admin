import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SvgIcon from '@/components/SvgIcon/index.vue'

describe('components/SvgIcon', () => {
  it('renders base class and symbol id', () => {
    const wrapper = mount(SvgIcon, { props: { iconClass: 'user' } })
    const svg = wrapper.find('svg')
    expect(svg.classes()).toEqual(['svg-icon'])
    const use = wrapper.find('use')
    expect(use.attributes('xlink:href')).toBe('#icon-user')
  })

  it('appends custom className when provided', () => {
    const wrapper = mount(SvgIcon, { props: { iconClass: 'user', className: 'custom' } })
    expect(wrapper.find('svg').classes()).toEqual(['svg-icon', 'custom'])
  })

  it('uses aria-hidden for accessibility', () => {
    const wrapper = mount(SvgIcon, { props: { iconClass: 'user' } })
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
  })
})
