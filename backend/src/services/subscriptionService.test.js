import { expect, test, describe } from 'vitest'
import { normalizeMonthlyCost, calculateDaysRemaining, isRenewingSoon } from './subscriptionService.js'

describe('normalizeMonthlyCost', () => {
  test('returns 0 when status is PAUSED', () => {
    expect(normalizeMonthlyCost(1000, 'MONTHLY', 'PAUSED')).toBe(0)
    expect(normalizeMonthlyCost(12000, 'YEARLY', 'PAUSED')).toBe(0)
  })

  test('returns full cost when billing cycle is MONTHLY and status is ACTIVE', () => {
    expect(normalizeMonthlyCost(1000, 'MONTHLY', 'ACTIVE')).toBe(1000)
  })

  test('returns cost divided by 12 and rounded when billing cycle is YEARLY and status is ACTIVE', () => {
    expect(normalizeMonthlyCost(12000, 'YEARLY', 'ACTIVE')).toBe(1000)
    expect(normalizeMonthlyCost(10000, 'YEARLY', 'ACTIVE')).toBe(833) // 10000 / 12 = 833.33...
  })
})

describe('calculateDaysRemaining', () => {
  test('calculates correct days when renewal is in the future', () => {
    const current = new Date('2026-08-24T12:00:00Z')
    const renewal = new Date('2026-08-30T10:00:00Z')
    expect(calculateDaysRemaining(renewal, current)).toBe(6)
  })

  test('returns 0 when renewal is today', () => {
    const current = new Date('2026-08-24T23:59:00Z')
    const renewal = new Date('2026-08-24T00:00:00Z')
    expect(calculateDaysRemaining(renewal, current)).toBe(0)
  })

  test('returns negative when renewal is in the past', () => {
    const current = new Date('2026-08-24T00:00:00Z')
    const renewal = new Date('2026-08-20T00:00:00Z')
    expect(calculateDaysRemaining(renewal, current)).toBe(-4)
  })
})

describe('isRenewingSoon', () => {
  test('returns true for 0 days', () => {
    expect(isRenewingSoon(0)).toBe(true)
  })

  test('returns true for 7 days', () => {
    expect(isRenewingSoon(7)).toBe(true)
  })

  test('returns false for 8 days', () => {
    expect(isRenewingSoon(8)).toBe(false)
  })

  test('returns false for negative days', () => {
    expect(isRenewingSoon(-1)).toBe(false)
  })
})
