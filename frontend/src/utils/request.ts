import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getToken } from '@/utils/auth'

/** 后端统一响应结构（code === 20000 表示成功，由响应拦截器保证） */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message?: string
}

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_API,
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
  (error: AxiosError) => Promise.reject(error)
)

// response interceptor
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data as ApiResponse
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
          // 用户点击 Cancel 会 reject：静默吞掉，避免未处理的 promise rejection
        }).catch(() => undefined)
      }
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return response
  },
  (error: AxiosError) => {
    ElMessage({ message: error.message, type: 'error', duration: 5000 })
    return Promise.reject(error)
  }
)

/** 类型化请求封装：业务侧以 request<T>() 直接获得 ApiResponse<T>，无需断言 */
export function request<T = unknown>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  return service(config).then((response: AxiosResponse) => response.data as ApiResponse<T>)
}

export default request
