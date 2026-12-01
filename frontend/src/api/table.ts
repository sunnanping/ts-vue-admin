import request from '@/utils/request'

export interface TableItem {
  id: number
  date: string
  name: string
  address: string
}

export interface TableListData {
  total: number
  items: TableItem[]
}

export function list(query: { page: number; limit: number }) {
  return request<TableListData>({ url: '/table/list', method: 'get', params: query })
}
