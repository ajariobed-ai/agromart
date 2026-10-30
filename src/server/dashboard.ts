import 'server-only'

import { and, count, desc, eq, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { getCurrentUser, requireRole } from './auth'
import { listings, orders, profiles } from '@/src/db/schema'

export async function listMyListings() {
  const current = await getCurrentUser()
  if (!process.env.DATABASE_URL) return []

  const { db, withDatabaseRetry } = await import('@/src/db')
  const rows = await withDatabaseRetry(() =>
    db
      .select()
      .from(listings)
      .where(
        and(
          eq(listings.storeId, current.storeId),
          eq(listings.sellerId, current.user.id)
        )
      )
      .orderBy(desc(listings.createdAt))
      .limit(6)
  )

  return rows.map((row) => ({ ...row, priceKobo: row.priceKobo.toString() }))
}

export async function getMyListingCounts() {
  const current = await getCurrentUser()
  if (!process.env.DATABASE_URL) return { total: 0, active: 0, sold: 0 }
  const { db, withDatabaseRetry } = await import('@/src/db')
  const rows = await withDatabaseRetry(() =>
    db
      .select({ status: listings.status, total: count() })
      .from(listings)
      .where(
        and(
          eq(listings.storeId, current.storeId),
          eq(listings.sellerId, current.user.id)
        )
      )
      .groupBy(listings.status)
  )
  return rows.reduce(
    (result, row) => {
      result.total += row.total
      if (row.status === 'active') result.active = row.total
      if (row.status === 'sold') result.sold = row.total
      return result
    },
    { total: 0, active: 0, sold: 0 }
  )
}

export async function listMyPickupOrders() {
  const current = await requireRole('farmer')
  if (!process.env.DATABASE_URL) return { items: [], itemCount: 0 }
  const { db, withDatabaseRetry } = await import('@/src/db')
  const buyer = alias(profiles, 'pickup_buyer')
  const rows = await withDatabaseRetry(() => db.select({ id: orders.id, title: listings.title, quantity: orders.quantity,
    unit: listings.unit, amountKobo: orders.amountKobo, buyerName: buyer.fullName, buyerPhone: buyer.phone,
    paidAt: orders.paidAt })
    .from(orders)
    .innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .innerJoin(buyer, and(eq(buyer.id, orders.buyerId), eq(buyer.storeId, orders.storeId)))
    .where(and(eq(orders.storeId, current.storeId), eq(orders.sellerId, current.user.id), eq(orders.status, 'paid'),
      eq(orders.pickupStatus, 'awaiting_pickup')))
    .orderBy(desc(orders.paidAt)).limit(100))
  const [countRow] = await withDatabaseRetry(() => db.select({ itemCount: sql<string>`coalesce(sum(${orders.quantity}), 0)::text` })
    .from(orders).where(and(eq(orders.storeId, current.storeId), eq(orders.sellerId, current.user.id),
      eq(orders.status, 'paid'), eq(orders.pickupStatus, 'awaiting_pickup'))))
  return { items: rows.map((row) => ({ ...row, amountKobo: row.amountKobo.toString(), paidAt: row.paidAt?.toISOString() ?? null })),
    itemCount: Number(countRow?.itemCount ?? '0') }
}

export async function listMyPurchasedPickupOrders() {
  const current = await requireRole('farmer')
  if (!process.env.DATABASE_URL) return { items: [], itemCount: 0 }
  const { db, withDatabaseRetry } = await import('@/src/db')
  const seller = alias(profiles, 'pickup_seller')
  const where = and(eq(orders.storeId, current.storeId), eq(orders.buyerId, current.user.id),
    eq(orders.status, 'paid'), eq(orders.pickupStatus, 'awaiting_pickup'))
  const rows = await withDatabaseRetry(() => db.select({ id: orders.id, title: listings.title, quantity: orders.quantity,
    unit: listings.unit, amountKobo: orders.amountKobo, sellerName: seller.fullName, sellerPhone: seller.phone,
    paidAt: orders.paidAt })
    .from(orders)
    .innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .innerJoin(seller, and(eq(seller.id, orders.sellerId), eq(seller.storeId, orders.storeId)))
    .where(where).orderBy(desc(orders.paidAt)).limit(100))
  const [countRow] = await withDatabaseRetry(() => db.select({ itemCount: sql<string>`coalesce(sum(${orders.quantity}), 0)::text` })
    .from(orders).where(where))
  return { items: rows.map((row) => ({ ...row, amountKobo: row.amountKobo.toString(), paidAt: row.paidAt?.toISOString() ?? null })),
    itemCount: Number(countRow?.itemCount ?? '0') }
}

export async function listStoreListings() {
  const current = await requireRole('staff', 'owner')
  if (!process.env.DATABASE_URL) return []
  const { db, withDatabaseRetry } = await import('@/src/db')
  const rows = await withDatabaseRetry(() =>
    db
      .select()
      .from(listings)
      .where(eq(listings.storeId, current.storeId))
      .orderBy(desc(listings.createdAt))
      .limit(100)
  )
  return rows.map((row) => ({ ...row, priceKobo: row.priceKobo.toString() }))
}
