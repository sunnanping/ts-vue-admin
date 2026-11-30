import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getToken } from '@/utils/auth'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_API as string,
  timeout: 5000
})

// request interceptor
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token && config.headers) {
      config.headers['X-Token'] = token
    }
    return config
  },
  error => Promise.reject(error)
)

// response interceptor
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data as { code: number; data: unknown; message?: string }
    if (res.code !== 20000) {
      ElMessage({ message: res.message || 'Error', type: 'error', duration: 5000 })
      if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
        ElMessageBox.confirm(
          'You have been logged out, you can cancel to stay on this page, or log in again',
          'Confirm logout',
          { confirmButtonText: 'Re-Login', cancelButtonText: 'Cancel', type: 'warning' }
        ).then(async () => {
          const userStore = useUserStore()
          await userStore.resetToken()
          location.reload()
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return res as unknown as AxiosResponse
  },
  error => {
    ElMessage({ message: error.message, type: 'error', duration: 5000 })
    return Promise.reject(error)
  }
)

export default service
