'use server'

import { revalidatePath } from 'next/cache'
import { randomUUID } from 'node:crypto'
import { and, desc, eq, ilike, lt, or } from 'drizzle-orm'
import {
  listings,
  profiles,
  orderReports,
  orders,
  settings,
} from '@/src/db/schema'
import { requireRole, getCurrentUser } from './auth'
import { LISTING_CATEGORIES, type ListingCategory } from '@/lib/marketplace'

export type ListingFilters = { q?: string; category?: string; state?: string }
export type ListingCursor = { createdAt: string; id: string }
const LISTINGS_PAGE_SIZE = 12

export type ListingInput = {
  title: string
  category?: ListingCategory
  quantityText: string
  priceKobo: string
  state: string
  photoUrl?: string | null
}

function normalizeListingInput(input: ListingInput) {
  const title = input.title.trim()
  const quantityText = input.quantityText.trim()
  const state = input.state.trim()
  const priceKobo = BigInt(input.priceKobo)

  if (!title || title.length > 160) throw new Error('Enter a title up to 160 characters.')
  if (!quantityText || quantityText.length > 120) {
    throw new Error('Enter the available quantity and unit.')
  }
  if (!state || state.length > 80) throw new Error('Enter a valid state.')
  if (priceKobo <= BigInt(0)) throw new Error('Price must be greater than zero.')

  const photoUrl = input.photoUrl?.trim() || null
  if (photoUrl && !/^https:\/\//i.test(photoUrl)) {
    throw new Error('Photo URL must use HTTPS.')
  }

  const category = input.category && LISTING_CATEGORIES.includes(input.category) ? input.category : 'other'
  return { title, category, quantityText, state, priceKobo, photoUrl }
}

export async function createListing(input: ListingInput): Promise<string> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer')
  const values = normalizeListingInput(input)
  const [listing] = await withDatabaseRetry(() =>
    db
      .insert(listings)
      .values({
        ...values,
        storeId: current.storeId,
        sellerId: current.user.id,
      })
      .returning({ id: listings.id })
  )
  if (!listing) throw new Error('Could not create listing.')
  return listing.id
}

export async function editOwnListing(
  listingId: string,
  input: ListingInput
): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer')
  const values = normalizeListingInput(input)
  const updated = await withDatabaseRetry(() =>
    db
      .update(listings)
      .set(values)
      .where(
        and(
          eq(listings.id, listingId),
          eq(listings.storeId, current.storeId),
          eq(listings.sellerId, current.user.id)
        )
      )
      .returning({ id: listings.id })
  )
  if (updated.length === 0) throw new Error('Listing not found or not yours to edit.')
  revalidatePath('/app')
  revalidatePath('/app/catalogue')
}

export async function removeListing(listingId: string): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer', 'staff', 'owner')
  const conditions = [eq(listings.id, listingId), eq(listings.storeId, current.storeId)]
  if (current.role === 'farmer') conditions.push(eq(listings.sellerId, current.user.id))

  const removed = await withDatabaseRetry(() =>
    db
      .update(listings)
      .set({ status: 'removed' })
      .where(and(...conditions))
      .returning({ id: listings.id })
  )
  if (removed.length === 0) throw new Error('Listing not found or you cannot remove it.')
  revalidatePath('/app')
  revalidatePath('/app/catalogue')
}

export async function listActiveListings(filters: ListingFilters = {}, cursor?: ListingCursor, limit = LISTINGS_PAGE_SIZE + 1) {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const query = (filters.q ?? '').trim().slice(0, 80).replace(/[\\%_]/g, '\\$&')
  const conditions = [eq(listings.storeId, current.profile.storeId), eq(listings.status, 'active')]
  if (query) conditions.push(ilike(listings.title, `%${query}%`))
  if (filters.category && LISTING_CATEGORIES.includes(filters.category as ListingCategory)) {
    conditions.push(eq(listings.category, filters.category as ListingCategory))
  }
  if (filters.state) conditions.push(eq(listings.state, filters.state))
  if (cursor) {
    const createdAt = new Date(cursor.createdAt)
    if (!Number.isNaN(createdAt.getTime())) {
      conditions.push(or(lt(listings.createdAt, createdAt), and(eq(listings.createdAt, createdAt), lt(listings.id, cursor.id)))!)
    }
  }
  const rows = await withDatabaseRetry(() =>
    db
      .select({ id: listings.id, storeId: listings.storeId, sellerId: listings.sellerId, title: listings.title,
        category: listings.category, quantityText: listings.quantityText, priceKobo: listings.priceKobo,
        state: listings.state, photoUrl: listings.photoUrl, createdAt: listings.createdAt,
        sellerName: profiles.fullName })
      .from(listings)
      .innerJoin(profiles, and(eq(profiles.id, listings.sellerId), eq(profiles.storeId, listings.storeId)))
      .where(and(...conditions))
      .orderBy(desc(listings.createdAt), desc(listings.id))
      .limit(Math.max(1, Math.min(limit, LISTINGS_PAGE_SIZE + 2)))
  )

  return rows.map((row) => ({ ...row, priceKobo: row.priceKobo.toString() }))
}

export async function loadMoreListings(filters: ListingFilters, cursor: ListingCursor) {
  return listActiveListings(filters, cursor, LISTINGS_PAGE_SIZE + 1)
}

export async function createPendingOrder(listingId: string): Promise<string> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const [listing] = await withDatabaseRetry(() =>
    db
      .select({ id: listings.id, sellerId: listings.sellerId, priceKobo: listings.priceKobo })
      .from(listings)
      .where(
        and(
          eq(listings.id, listingId),
          eq(listings.storeId, current.storeId),
          eq(listings.status, 'active')
        )
      )
      .limit(1)
  )
  if (!listing) throw new Error('Listing is unavailable.')

  const [storeSettings] = await withDatabaseRetry(() =>
    db.select().from(settings).where(eq(settings.storeId, current.storeId)).limit(1)
  )
  if (!storeSettings) throw new Error('Marketplace settings are missing.')

  // A listing has no numeric quantity column; the listing price is therefore
  // the complete amount for this single-listing order until quantity semantics are defined.
  const amountKobo = listing.priceKobo
  const feeKobo =
    (amountKobo * BigInt(storeSettings.platformFeePercent) + BigInt(50)) / BigInt(100)
  const orderId = randomUUID()
  const paystackReference = `AGM-${randomUUID()}`

  const inserted = await withDatabaseRetry(() =>
    db
      .insert(orders)
      .values({
        id: orderId,
        storeId: current.storeId,
        listingId: listing.id,
        buyerId: current.user.id,
        sellerId: listing.sellerId,
        amountKobo,
        feeKobo,
        status: 'pending',
        paystackReference,
      })
      .onConflictDoNothing({ target: orders.id })
      .returning({ id: orders.id })
  )

  if (inserted.length > 0) return inserted[0].id

  // A retry after a committed insert but lost response reuses this request's id.
  const [existing] = await withDatabaseRetry(() =>
    db
      .select({ id: orders.id, buyerId: orders.buyerId })
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.storeId, current.storeId)))
      .limit(1)
  )
  if (existing?.buyerId === current.user.id) return existing.id
  throw new Error('Could not create order.')
}

export async function listMyOrders() {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const rows = await withDatabaseRetry(() =>
    db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.storeId, current.storeId),
          or(eq(orders.buyerId, current.user.id), eq(orders.sellerId, current.user.id))
        )
      )
      .orderBy(desc(orders.createdAt))
  )

  return rows.map((row) => ({
    ...row,
    amountKobo: row.amountKobo.toString(),
    feeKobo: row.feeKobo.toString(),
  }))
}

export async function reportOrderProblem(orderId: string, note: string): Promise<string> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const cleanNote = note.trim()
  if (cleanNote.length < 5 || cleanNote.length > 2000) {
    throw new Error('Describe the problem in 5 to 2,000 characters.')
  }

  const [order] = await withDatabaseRetry(() =>
    db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.storeId, current.storeId),
          or(eq(orders.buyerId, current.user.id), eq(orders.sellerId, current.user.id))
        )
      )
      .limit(1)
  )
  if (!order) throw new Error('Order not found or you are not a participant.')

  const [report] = await withDatabaseRetry(() =>
    db
      .insert(orderReports)
      .values({
        storeId: current.storeId,
        orderId: order.id,
        reporterId: current.user.id,
        note: cleanNote,
      })
      .returning({ id: orderReports.id })
  )
  if (!report) throw new Error('Could not create report.')
  return report.id
}

export async function setPlatformFee(platformFeePercent: number): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('owner')
  if (!Number.isInteger(platformFeePercent) || platformFeePercent < 0 || platformFeePercent > 100) {
    throw new Error('Platform fee must be a whole-number percentage from 0 to 100.')
  }

  const updated = await withDatabaseRetry(() =>
    db
      .update(settings)
      .set({ platformFeePercent })
      .where(eq(settings.storeId, current.storeId))
      .returning({ storeId: settings.storeId })
  )
  if (updated.length === 0) throw new Error('Marketplace settings are missing.')
}
