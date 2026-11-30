import { MockMethod } from 'vite-plugin-mock'

const tokens = {
  admin: { token: 'admin-token' },
  editor: { token: 'editor-token' }
}

const users: Record<string, { name: string; avatar: string; role: string }> = {
  'admin-token': { name: 'Super Admin', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', role: ['admin'] },
  'editor-token': { name: 'Normal Editor', avatar: 'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c4dpng.png', role: ['editor'] }
}

export default [
  {
    url: '/dev-api/user/login',
    method: 'post',
    response: ({ body }: { body: { username: string } }) => {
      const res = tokens[body.username as keyof typeof tokens]
      if (res) {
        return { code: 20000, data: res }
      }
      return { code: 60204, message: 'Account and password are incorrect.' }
    }
  },
  {
    url: '/dev-api/user/info',
    method: 'get',
    response: ({ query }: { query: { token: string } }) => {
      const user = users[query.token]
      if (user) {
        return { code: 20000, data: user }
      }
      return { code: 50008, message: 'Login failed, unable to get user details.' }
    }
  },
  {
    url: '/dev-api/user/logout',
    method: 'post',
    response: () => {
      return { code: 20000, data: 'success' }
    }
  }
] as MockMethod[]
