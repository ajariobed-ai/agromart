const nairaWhole = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const nairaWithKobo = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formats a numeric amount as Nigerian naira, e.g. ₦42,000 or ₦1,250.50. */
export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0'

  return Number.isInteger(amount)
    ? nairaWhole.format(amount)
    : nairaWithKobo.format(amount)
}

/** Formats integer kobo without converting through floating point. */
export function formatKobo(value: string | bigint): string {
  const kobo = typeof value === 'bigint' ? value : BigInt(value)
  const whole = kobo / BigInt(100)
  const fraction = kobo % BigInt(100)
  const formatted = `₦${whole.toLocaleString('en-NG')}`
  return fraction === BigInt(0) ? formatted : `${formatted}.${fraction.toString().padStart(2, '0')}`
}

const dateFormatter = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

export type StockStatus = 'available' | 'low' | 'sold-out' | 'unavailable'

export const LOW_STOCK_THRESHOLD = 5

/**
 * A product that is inactive, or whose store is inactive, is never presented
 * as purchasable even when a quantity is still recorded.
 */
export function getStockStatus(
  product: { quantity_available: number; is_active: boolean },
  storeIsActive = true
): StockStatus {
  if (!product.is_active || !storeIsActive) return 'unavailable'
  if (product.quantity_available <= 0) return 'sold-out'
  if (product.quantity_available <= LOW_STOCK_THRESHOLD) return 'low'
  return 'available'
}

export function stockLabel(status: StockStatus): string {
  switch (status) {
    case 'available':
      return 'In stock'
    case 'low':
      return 'Low stock'
    case 'sold-out':
      return 'Sold out'
    default:
      return 'Unavailable'
  }
}
