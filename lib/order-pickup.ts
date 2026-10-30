export type PickupOrderStatus = 'pending' | 'paid' | 'cancelled'
export type PickupStatus = 'not_applicable' | 'awaiting_pickup' | 'picked_up' | 'expired'

export function isAwaitingPickup(orderStatus: PickupOrderStatus, pickupStatus: PickupStatus): boolean {
  return orderStatus === 'paid' && pickupStatus === 'awaiting_pickup'
}

export function pickupStatusForNewlyPaidOrder(): PickupStatus {
  return 'awaiting_pickup'
}

export function countAwaitingPickupItems(
  lines: { orderStatus: PickupOrderStatus; pickupStatus: PickupStatus; quantity: number }[]
): number {
  return lines.reduce((total, line) => total + (isAwaitingPickup(line.orderStatus, line.pickupStatus) ? line.quantity : 0), 0)
}
