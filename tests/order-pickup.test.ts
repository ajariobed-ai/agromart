import { describe, expect, it } from 'vitest'
import { countAwaitingPickupItems, isAwaitingPickup, pickupStatusForNewlyPaidOrder } from '@/lib/order-pickup'

describe('paid order pickup tracking', () => {
  it('starts newly paid items in the pickup queue', () => {
    const pickupStatus = pickupStatusForNewlyPaidOrder()
    expect(isAwaitingPickup('paid', pickupStatus)).toBe(true)
  })

  it('excludes unpaid, cancelled, already collected, and legacy untracked orders', () => {
    expect(isAwaitingPickup('pending', 'awaiting_pickup')).toBe(false)
    expect(isAwaitingPickup('cancelled', 'awaiting_pickup')).toBe(false)
    expect(isAwaitingPickup('paid', 'picked_up')).toBe(false)
    expect(isAwaitingPickup('paid', 'not_applicable')).toBe(false)
  })

  it('counts product units awaiting pickup rather than checkout rows', () => {
    expect(countAwaitingPickupItems([
      { orderStatus: 'paid', pickupStatus: 'awaiting_pickup', quantity: 3 },
      { orderStatus: 'paid', pickupStatus: 'picked_up', quantity: 2 },
      { orderStatus: 'pending', pickupStatus: 'awaiting_pickup', quantity: 5 },
    ])).toBe(3)
  })
})
