import { MockMethod } from 'vite-plugin-mock'

let idCounter = 0
const generateData = (count: number) => {
  const list = []
  for (let i = 0; i < count; i++) {
    list.push({
      id: ++idCounter,
      date: '2016-05-03',
      name: `Tom ${i + 1}`,
      address: 'No. 189, Grove St, Los Angeles'
    })
  }
  return list
}

export default [
  {
    url: '/dev-api/table/list',
    method: 'get',
    response: ({ query }: { query: { page: number; limit: number } }) => {
      const list = generateData(100)
      // URL query 为字符串，必须显式转数值，否则 start + limit 会字符串拼接
      const page = Number(query.page) || 1
      const limit = Number(query.limit) || 10
      const start = (page - 1) * limit
      const end = start + limit
      return {
        code: 20000,
        data: {
          total: list.length,
          items: list.slice(start, end)
        }
      }
    }
  }
] as MockMethod[]
