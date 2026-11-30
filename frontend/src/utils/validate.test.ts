import { describe, it, expect } from 'vitest'
import { validUsername } from '@/utils/validate'

describe('utils/validate', () => {
  it('accepts "admin"', () => {
    expect(validUsername('admin')).toBe(true)
  })

  it('accepts "editor"', () => {
    expect(validUsername('editor')).toBe(true)
  })

  it('rejects arbitrary strings', () => {
    expect(validUsername('user')).toBe(false)
    expect(validUsername('root')).toBe(false)
    expect(validUsername('')).toBe(false)
  })

  it('trims whitespace', () => {
    expect(validUsername('  admin  ')).toBe(true)
    expect(validUsername(' admin')).toBe(true)
  })

  it('empty trimmed string fails', () => {
    expect(validUsername('   ')).toBe(false)
  })
})
