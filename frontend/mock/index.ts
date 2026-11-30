import { MockMethod } from 'vite-plugin-mock'
import user from './user'
import table from './table'

export default [...user, ...table] as MockMethod[]
