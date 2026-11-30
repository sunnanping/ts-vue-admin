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
      const page = query.page || 1
      const limit = query.limit || 10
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
