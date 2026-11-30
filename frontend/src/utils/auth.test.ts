import { describe, it, expect, beforeEach } from 'vitest'
import Cookies from 'js-cookie'
import { getToken, setToken, removeToken } from '@/utils/auth'

const TOKEN_KEY = 'vue_admin_template_token'

describe('utils/auth', () => {
  beforeEach(() => {
    Cookies.remove(TOKEN_KEY)
  })

  it('getToken returns undefined when no cookie', () => {
    expect(getToken()).toBeUndefined()
  })

  it('setToken stores token and getToken retrieves it', () => {
    setToken('admin-token')
    expect(getToken()).toBe('admin-token')
  })

  it('removeToken clears the cookie', () => {
    setToken('admin-token')
    expect(getToken()).toBe('admin-token')
    removeToken()
    expect(getToken()).toBeUndefined()
  })

  it('token survives overwrite', () => {
    setToken('token-a')
    setToken('token-b')
    expect(getToken()).toBe('token-b')
  })

  it('getToken is exactly js-cookie with the vue_admin_template_token key', () => {
    setToken('x')
    expect(Cookies.get(TOKEN_KEY)).toBe('x')
  })
})
