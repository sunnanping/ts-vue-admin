import { describe, it, expect } from 'vitest'
import getPageTitle from '@/utils/get-page-title'

describe('utils/get-page-title', () => {
  it('concatenates page title with app title', () => {
    expect(getPageTitle('Dashboard')).toBe('Dashboard - Vue Admin Template')
  })

  it('returns app title only when pageTitle is empty/undefined', () => {
    expect(getPageTitle()).toBe('Vue Admin Template')
    expect(getPageTitle('')).toBe('Vue Admin Template')
  })
})
