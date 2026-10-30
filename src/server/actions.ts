'use server'

import { revalidatePath } from 'next/cache'
import { randomUUID } from 'node:crypto'
import { and, desc, eq, ilike, inArray, lt, or, sql } from 'drizzle-orm'
import {
  checkouts,
  listings,
  profiles,
  orderReports,
  orders,
  settings,
  reservations,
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
  unit?: string
  availableQuantity?: number
}

function normalizeListingInput(input: ListingInput) {
  const title = input.title.trim()
  const quantityText = input.quantityText.trim()
  const state = input.state.trim()
  const unit = input.unit?.trim() || 'item'
  const availableQuantity = input.availableQuantity ?? 1
  const priceKobo = BigInt(input.priceKobo)

  if (!title || title.length > 160) throw new Error('Enter a title up to 160 characters.')
  if (!quantityText || quantityText.length > 120) {
    throw new Error('Enter the available quantity and unit.')
  }
  if (!state || state.length > 80) throw new Error('Enter a valid state.')
  if (!unit || unit.length > 40) throw new Error('Enter a valid unit, such as tomato or 50 kg bag.')
  if (!Number.isSafeInteger(availableQuantity) || availableQuantity < 0) throw new Error('Enter a valid available quantity.')
  if (priceKobo <= BigInt(0)) throw new Error('Price must be greater than zero.')

  const photoUrl = input.photoUrl?.trim() || null
  if (photoUrl && !/^https:\/\//i.test(photoUrl)) {
    throw new Error('Photo URL must use HTTPS.')
  }

  const category = input.category && LISTING_CATEGORIES.includes(input.category) ? input.category : 'other'
  return { title, category, quantityText, unit, availableQuantity, state, priceKobo, photoUrl }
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

/** Staff can pause a marketplace listing by setting stock to zero without removing it. */
export async function setMarketplaceListingStock(formData: FormData): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('staff', 'owner')
  const listingId = String(formData.get('listingId') ?? '').trim()
  const rawQuantity = String(formData.get('quantity') ?? '').trim()
  const quantity = /^\d+$/.test(rawQuantity) ? Number(rawQuantity) : Number.NaN
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) throw new Error('That listing could not be identified.')
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 1_000_000) {
    throw new Error('Stock must be a whole number from 0 to 1,000,000.')
  }

  const updated = await withDatabaseRetry(() => db.update(listings)
    .set({
      availableQuantity: quantity,
      quantityText: sql`${quantity.toLocaleString('en-NG')} || ' ' || ${listings.unit} || case when ${quantity} = 1 then '' else 's' end || ' available'`,
    })
    .where(and(eq(listings.id, listingId), eq(listings.storeId, current.storeId), eq(listings.status, 'active')))
    .returning({ id: listings.id }))
  if (!updated.length) throw new Error('Active listing not found in your store.')
  revalidatePath('/app/staff')
  revalidatePath('/app')
  revalidatePath('/app/marketplace')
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
        unit: listings.unit, availableQuantity: listings.availableQuantity, isDemo: listings.isDemo,
        priceSourceUrl: listings.priceSourceUrl,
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

export type DemoCartItem = { listingId: string; quantity: number }

export async function createDemoCheckout(items: DemoCartItem[]): Promise<string> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) throw new Error('Choose between 1 and 20 products.')
  const quantities = new Map<string, number>()
  for (const item of items) {
    if (!item || typeof item.listingId !== 'string' || !/^[0-9a-f-]{36}$/i.test(item.listingId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
      throw new Error('Your order contains an invalid product or quantity.')
    }
    quantities.set(item.listingId, (quantities.get(item.listingId) ?? 0) + item.quantity)
  }
  const ids = [...quantities.keys()]
  const selected = await withDatabaseRetry(() => db.select({ id: listings.id, sellerId: listings.sellerId, priceKobo: listings.priceKobo, availableQuantity: listings.availableQuantity })
    .from(listings).where(and(eq(listings.storeId, current.storeId), eq(listings.status, 'active'), inArray(listings.id, ids))))
  if (selected.length !== ids.length) throw new Error('One or more products are no longer available.')
  for (const listing of selected) {
    const quantity = quantities.get(listing.id) ?? 0
    if (listing.sellerId === current.user.id) throw new Error('You cannot order your own listing.')
    if (quantity > listing.availableQuantity) throw new Error('The available quantity changed. Update your order and try again.')
  }
  const [storeSettings] = await withDatabaseRetry(() => db.select().from(settings).where(eq(settings.storeId, current.storeId)).limit(1))
  if (!storeSettings) throw new Error('Marketplace settings are missing.')
  const lines = selected.map((listing) => {
    const quantity = quantities.get(listing.id)!
    const amountKobo = listing.priceKobo * BigInt(quantity)
    const feeKobo = (amountKobo * BigInt(storeSettings.platformFeePercent) + BigInt(50)) / BigInt(100)
    return { id: randomUUID(), storeId: current.storeId, listingId: listing.id, checkoutId: '', buyerId: current.user.id,
      sellerId: listing.sellerId, quantity, unitPriceKobo: listing.priceKobo, amountKobo, feeKobo,
      status: 'pending' as const, paystackReference: `DEMO-${randomUUID()}` }
  })
  const amountKobo = lines.reduce((sum, line) => sum + line.amountKobo, BigInt(0))
  const feeKobo = lines.reduce((sum, line) => sum + line.feeKobo, BigInt(0))
  const checkoutId = randomUUID()
  for (const line of lines) line.checkoutId = checkoutId
  await withDatabaseRetry(() => db.batch([
    db.insert(checkouts).values({ id: checkoutId, storeId: current.storeId, buyerId: current.user.id, amountKobo, feeKobo, status: 'pending', paymentMode: 'demo' }),
    db.insert(orders).values(lines),
  ]))
  revalidatePath('/app/reservations')
  return checkoutId
}

export async function getDemoCheckout(checkoutId: string) {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts)
    .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1))
  if (!checkout) throw new Error('Order not found.')
  const lines = await withDatabaseRetry(() => db.select({ id: orders.id, listingId: orders.listingId, title: listings.title,
    quantity: orders.quantity, unit: listings.unit, unitPriceKobo: orders.unitPriceKobo, amountKobo: orders.amountKobo,
    state: listings.state, sellerName: profiles.fullName })
    .from(orders).innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .innerJoin(profiles, and(eq(profiles.id, orders.sellerId), eq(profiles.storeId, orders.storeId)))
    .where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, current.storeId)))
    .orderBy(desc(orders.createdAt)))
  const [reservation] = await withDatabaseRetry(() => db.select().from(reservations)
    .where(and(eq(reservations.checkoutId, checkout.id), eq(reservations.storeId, current.storeId), eq(reservations.buyerId, current.user.id))).limit(1))
  return {
    ...checkout,
    amountKobo: checkout.amountKobo.toString(), feeKobo: checkout.feeKobo.toString(),
    lines: lines.map((line) => ({ ...line, amountKobo: line.amountKobo.toString(), unitPriceKobo: line.unitPriceKobo.toString() })),
    reservation: reservation ? { ...reservation, createdAt: reservation.createdAt.toISOString() } : null,
  }
}

export async function completeDemoPayment(checkoutId: string): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts)
    .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1))
  if (!checkout || checkout.paymentMode !== 'demo') throw new Error('Demo order not found.')
  const lines = await withDatabaseRetry(() => db.select({ id: orders.id, listingId: orders.listingId, quantity: orders.quantity })
    .from(orders).where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, current.storeId))))
  if (lines.length === 0) throw new Error('This order has no products.')
  if (checkout.status === 'pending') {
    const inventory = await withDatabaseRetry(() => db.select({ id: listings.id, quantity: listings.availableQuantity })
      .from(listings).where(and(eq(listings.storeId, current.storeId), inArray(listings.id, lines.map((line) => line.listingId)))))
    if (inventory.length !== lines.length || lines.some((line) => (inventory.find((row) => row.id === line.listingId)?.quantity ?? 0) < line.quantity)) {
      throw new Error('Some items are no longer available in the requested quantity.')
    }
    // Claim the pending checkout inside the batch transaction first. Concurrent
    // requests either see no claimable row (and abort) or perform stock updates once.
    const claimCheckout = db.execute(sql`
      with claimed as (
        update ${checkouts}
        set ${checkouts.status} = 'paid', ${checkouts.paidAt} = now()
        where ${checkouts.id} = ${checkout.id}
          and ${checkouts.storeId} = ${current.storeId}
          and ${checkouts.buyerId} = ${current.user.id}
          and ${checkouts.status} = 'pending'
          and ${checkouts.paymentMode} = 'demo'
        returning ${checkouts.id}
      )
      select 1 / (select count(*)::int from claimed)
    `)
    const stockQueries = lines.map((line) => db.execute(sql`
      with updated as (
        update ${listings}
        set ${listings.availableQuantity} = ${listings.availableQuantity} - ${line.quantity},
            ${listings.quantityText} = (${listings.availableQuantity} - ${line.quantity})::text || ' ' || ${listings.unit} || case when ${listings.availableQuantity} - ${line.quantity} = 1 then '' else 's' end || ' available'
        where ${listings.id} = ${line.listingId}
          and ${listings.storeId} = ${current.storeId}
          and ${listings.availableQuantity} >= ${line.quantity}
        returning ${listings.id}
      )
      select 1 / (select count(*)::int from updated)
    `))
    try {
      await withDatabaseRetry(() => db.batch([
        claimCheckout,
        ...stockQueries,
        db.update(orders).set({ status: 'paid', paidAt: new Date() }).where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, current.storeId), eq(orders.status, 'pending'))),
        db.insert(reservations).values({ storeId: current.storeId, checkoutId: checkout.id, buyerId: current.user.id, status: 'confirmed' }).onConflictDoNothing({ target: reservations.checkoutId }),
      ]))
    } catch (error) {
      // A lost HTTP response can hide a committed transaction. Treat that case
      // as success when the checkout and its reservation are both persisted.
      const [latest] = await withDatabaseRetry(() => db.select({ status: checkouts.status }).from(checkouts)
        .where(and(eq(checkouts.id, checkout.id), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1))
      const [confirmed] = await withDatabaseRetry(() => db.select({ id: reservations.id }).from(reservations)
        .where(and(eq(reservations.checkoutId, checkout.id), eq(reservations.storeId, current.storeId), eq(reservations.buyerId, current.user.id))).limit(1))
      if (latest?.status !== 'paid' || !confirmed) throw error
    }
  } else if (checkout.status !== 'paid') {
    throw new Error('This order can no longer be paid.')
  }
  revalidatePath('/app/reservations')
  revalidatePath('/app/marketplace')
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
        quantity: 1,
        unitPriceKobo: listing.priceKobo,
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
