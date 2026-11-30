import request from '@/utils/request'

export function list(query: Record<string, unknown>) {
  return request({ url: '/table/list', method: 'get', params: query })
}
