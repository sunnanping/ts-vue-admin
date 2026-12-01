import type { FormItemRule } from 'element-plus'
import { validUsername } from '@/utils/validate'

/** 登录表单校验规则（独立模块便于单元测试 validator 逻辑） */
export const loginRules: Record<'username' | 'password', FormItemRule[]> = {
  username: [
    { required: true, message: 'Please input your username', trigger: 'blur' },
    {
      validator: (_rule: unknown, value: string, callback: (_?: Error) => void) => {
        if (!validUsername(value)) {
          callback(new Error('Please enter the correct user name'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: 'Please input your password', trigger: 'blur' },
    { min: 6, message: 'The password can not be less than 6 digits', trigger: 'blur' }
  ]
}
