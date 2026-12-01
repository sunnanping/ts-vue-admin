import request from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginData {
  token: string
}

export interface UserInfoData {
  name: string
  avatar: string
}

export function login(data: LoginParams) {
  return request<LoginData>({ url: '/user/login', method: 'post', data })
}

export function getInfo(token: string) {
  return request<UserInfoData>({ url: '/user/info', method: 'get', params: { token } })
}

export function logout() {
  return request<string>({ url: '/user/logout', method: 'post' })
}
