import { describe, it, expect } from 'vitest'
import { loginRules } from '@/views/login/rules'

function runValidator(value: string): Promise<Error | undefined> {
  return new Promise(resolve => {
    const validator = loginRules.username[1].validator as unknown as
      (rule: unknown, value: string, callback: (err?: Error) => void) => void
    validator({}, value, (err?: Error) => resolve(err))
  })
}

describe('views/login/rules', () => {
  it('username validator passes for valid usernames', async () => {
    await expect(runValidator('admin')).resolves.toBeUndefined()
    await expect(runValidator('editor')).resolves.toBeUndefined()
  })

  it('username validator fails with error for invalid usernames', async () => {
    const err = await runValidator('hacker')
    expect(err).toBeInstanceOf(Error)
    expect(err!.message).toBe('Please enter the correct user name')
  })

  it('username required rule and password rules are declared', () => {
    expect(loginRules.username[0].required).toBe(true)
    expect(loginRules.password[0].required).toBe(true)
    expect(loginRules.password[1].min).toBe(6)
    expect(loginRules.username[1].trigger).toBe('blur')
  })
})
