import { describe, expect, it } from 'vitest'
import {
  formatDate,
  formatNaira,
  getStockStatus,
  LOW_STOCK_THRESHOLD,
  stockLabel,
} from '@/lib/format'

describe('formatNaira', () => {
  it('formats whole naira amounts without decimals', () => {
    expect(formatNaira(42000)).toBe('₦42,000')
    expect(formatNaira(0)).toBe('₦0')
  })

  it('keeps kobo when the amount is not whole', () => {
    expect(formatNaira(1250.5)).toBe('₦1,250.50')
  })

  it('falls back to zero for invalid input', () => {
    expect(formatNaira(Number.NaN)).toBe('₦0')
    expect(formatNaira(Number.POSITIVE_INFINITY)).toBe('₦0')
  })
})

describe('formatDate', () => {
  it('formats a valid ISO timestamp', () => {
    expect(formatDate('2026-10-29T10:00:00.000Z')).toMatch(/2026/)
  })

  it('returns an em dash for invalid dates', () => {
    expect(formatDate('not-a-date')).toBe('—')
  })
})

describe('getStockStatus', () => {
  it('marks an active product with quantity as available', () => {
    expect(getStockStatus({ quantity_available: 20, is_active: true })).toBe('available')
  })

  it('marks quantities at or below the threshold as low', () => {
    expect(
      getStockStatus({
        quantity_available: LOW_STOCK_THRESHOLD,
        is_active: true,
      })
    ).toBe('low')
    expect(getStockStatus({ quantity_available: 1, is_active: true })).toBe('low')
  })

  it('marks zero quantity as sold out', () => {
    expect(getStockStatus({ quantity_available: 0, is_active: true })).toBe('sold-out')
  })

  it('never presents an inactive product or inactive store as in stock', () => {
    expect(getStockStatus({ quantity_available: 50, is_active: false })).toBe('unavailable')
    expect(getStockStatus({ quantity_available: 50, is_active: true }, false)).toBe(
      'unavailable'
    )
  })

  it('has a label for every status', () => {
    expect(stockLabel('available')).toBe('In stock')
    expect(stockLabel('low')).toBe('Low stock')
    expect(stockLabel('sold-out')).toBe('Sold out')
    expect(stockLabel('unavailable')).toBe('Unavailable')
  })
})
