import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as apiLogin, logout as apiLogout, getInfo as apiGetInfo } from '@/api/user'
import { getToken, setToken, removeToken } from '@/utils/auth'

interface LoginResponse {
  code: number
  data: { token: string }
}

interface UserInfoResponse {
  code: number
  data: { name: string; avatar: string }
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(getToken() || '')
  const name = ref<string>('')
  const avatar = ref<string>('')

  async function login(userInfo: { username: string; password: string }) {
    const username = userInfo.username.trim()
    const res = (await apiLogin({ username, password: userInfo.password })) as unknown as LoginResponse
    token.value = res.data.token
    setToken(res.data.token)
  }

  async function getInfo() {
    const res = (await apiGetInfo(token.value)) as unknown as UserInfoResponse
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
