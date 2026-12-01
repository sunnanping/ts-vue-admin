import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as apiLogin, logout as apiLogout, getInfo as apiGetInfo } from '@/api/user'
import type { LoginParams } from '@/api/user'
import { getToken, setToken, removeToken } from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(getToken() || '')
  const name = ref<string>('')
  const avatar = ref<string>('')

  async function login(userInfo: LoginParams) {
    const username = userInfo.username.trim()
    // res 类型为 ApiResponse<LoginData>，由 api 层泛型提供
    const res = await apiLogin({ username, password: userInfo.password })
    token.value = res.data.token
    setToken(res.data.token)
  }

  async function getInfo() {
    // res 类型为 ApiResponse<UserInfoData>
    const res = await apiGetInfo(token.value)
    if (!res.data) {
      throw new Error('Verification failed, please Login again.')
    }
    name.value = res.data.name
    avatar.value = res.data.avatar
    return res.data
  }

  async function logout() {
    await apiLogout()
    removeToken()
    token.value = ''
    name.value = ''
    avatar.value = ''
  }

  async function resetToken() {
    removeToken()
    token.value = ''
    name.value = ''
    avatar.value = ''
  }

  return { token, name, avatar, login, getInfo, logout, resetToken }
})
