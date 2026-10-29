import 'server-only'

import { and, count, desc, eq } from 'drizzle-orm'
import { getCurrentUser, requireRole } from './auth'
import { listings } from '@/src/db/schema'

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
