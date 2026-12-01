import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createPinia, setActivePinia } from 'pinia'

const h = vi.hoisted(() => ({
  query: {} as Record<string, string>,
  push: vi.fn(() => Promise.resolve()),
  validate: vi.fn(() => Promise.resolve(true))
}))

vi.mock('vue-router', async importOriginal => {
  const actual: Record<string, unknown> = await importOriginal()
  return {
    ...actual,
    useRoute: () => ({ query: h.query }),
    useRouter: () => ({ push: h.push })
  }
})

vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  getInfo: vi.fn()
}))

import { ElMessage } from 'element-plus'
import { login as apiLogin, getInfo as apiGetInfo } from '@/api/user'
import Login from '@/views/login/index.vue'

// el-form stub：暴露 validate 供模板 ref 调用；render:null 变体用于 formRef 缺失分支
const ElFormStub = defineComponent({
  name: 'ElFormStub',
  setup() {
    return { validate: h.validate }
  },
  template: '<form class="stub-el-form"><slot /></form>'
})
const ElInputStub = defineComponent({
  props: { type: { type: String, default: 'text' }, modelValue: { type: String, default: '' } },
  emits: ['update:modelValue'],
  template: `<input class="stub-el-input" :type="type" :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)" />`
})

const stubs = {
  'el-form': ElFormStub,
  'el-form-item': { template: '<div class="stub-el-form-item"><slot /></div>' },
  'el-input': ElInputStub,
  'el-button': { template: '<button class="stub-el-button"><slot /></button>' },
  'svg-icon': true
}

function mountLogin() {
  return mount(Login, {
    global: {
      stubs,
      plugins: [createPinia()]
    }
  })
}

describe('views/login', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    h.query = {}
    h.push.mockImplementation(() => Promise.resolve())
    h.validate.mockImplementation(() => Promise.resolve(true))
    vi.mocked(apiLogin).mockResolvedValue({ code: 20000, data: { token: 't' } } as never)
    vi.mocked(apiGetInfo).mockResolvedValue({
      code: 20000,
      data: { name: 'n', avatar: 'a' }
    } as never)
  })

  it('defaults: username/password prefilled, password input masked', () => {
    const wrapper = mountLogin()
    const inputs = wrapper.findAll('.stub-el-input')
    expect((inputs[0].element as HTMLInputElement).value).toBe('admin')
    expect((inputs[1].element as HTMLInputElement).value).toBe('111111')
    expect(inputs[1].attributes('type')).toBe('password')
  })

  it('showPwd toggles password visibility on .show-pwd click', async () => {
    const wrapper = mountLogin()
    await wrapper.find('.show-pwd').trigger('click')
    expect(wrapper.findAll('.stub-el-input')[1].attributes('type')).toBe('text')
    await wrapper.find('.show-pwd').trigger('click')
    expect(wrapper.findAll('.stub-el-input')[1].attributes('type')).toBe('password')
  })

  it('v-model syncs edited username and password into login payload', async () => {
    const wrapper = mountLogin()
    const inputs = wrapper.findAll('.stub-el-input')
    await inputs[0].setValue('editor')
    await inputs[1].setValue('123456')
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(apiLogin).toHaveBeenCalledWith({ username: 'editor', password: '123456' })
  })

  it('successful login: api called, success message, redirect to /', async () => {
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(apiLogin).toHaveBeenCalledWith({ username: 'admin', password: '111111' })
    expect(apiGetInfo).toHaveBeenCalled()
    expect(ElMessage.success).toHaveBeenCalledWith('Login successful')
    expect(h.push).toHaveBeenCalledWith({ path: '/' })
  })

  it('redirects to route.query.redirect after login', async () => {
    h.query = { redirect: '/example/table' }
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(h.push).toHaveBeenCalledWith({ path: '/example/table' })
  })

  it('validation failure rejects login flow silently', async () => {
    h.validate.mockImplementation(() => Promise.reject(new Error('invalid')))
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(apiLogin).not.toHaveBeenCalled()
    expect(h.push).not.toHaveBeenCalled()
  })

  it('validation resolves false: no login call', async () => {
    h.validate.mockImplementation(() => Promise.resolve(false))
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(apiLogin).not.toHaveBeenCalled()
  })

  it('missing formRef returns early', async () => {
    const wrapper = mountLogin()
    // setupState 被 proxyRefs 包装：赋值 null 等价于 formRef.value = null
    ;(wrapper.vm.$ as unknown as { setupState: { formRef: unknown } }).setupState.formRef = null
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(apiLogin).not.toHaveBeenCalled()
    expect(h.validate).not.toHaveBeenCalled()
  })

  it('login failure shows ElMessage.error with error message', async () => {
    vi.mocked(apiLogin).mockRejectedValueOnce(new Error('wrong password'))
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(ElMessage.error).toHaveBeenCalledWith('wrong password')
  })

  it('non-Error rejection falls back to generic message', async () => {
    vi.mocked(apiLogin).mockRejectedValueOnce('boom')
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-button').trigger('click')
    await flushPromises()
    expect(ElMessage.error).toHaveBeenCalledWith('Login failed')
  })

  it('enter key on form triggers handleLogin', async () => {
    const wrapper = mountLogin()
    await wrapper.find('.stub-el-form').trigger('keyup.enter')
    await flushPromises()
    expect(apiLogin).toHaveBeenCalled()
  })
})
