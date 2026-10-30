'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { and, desc, eq, ilike, inArray, lt, or, sql } from 'drizzle-orm'
import {
  checkouts,
  farmerEarnings,
  listings,
  profiles,
  orderReports,
  orders,
  settings,
  reservations,
  payoutRequests,
  sellerPayoutAccounts,
  paymentAttempts,
  paymentRefunds,
} from '@/src/db/schema'
import { requireRole, getCurrentUser } from './auth'
import { LISTING_CATEGORIES, type ListingCategory } from '@/lib/marketplace'
import { buildPaystackCallbackUrl, createPaystackTransferRecipient, initializePaystackTransaction, initiatePaystackTransfer, requirePaystackTestKey } from './paystack'
import { PaystackRejectedError } from './paystack'
import { errorState, successState, type FormState } from '@/lib/validation/form'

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

export type StoreOrderReport = { id: string; note: string; status: 'open' | 'resolved'; createdAt: string; reporterName: string }
export type StoreOrderLine = { id: string; title: string; quantity: number; unit: string; unitPriceKobo: string; amountKobo: string; paystackReference: string; pickupStatus: 'not_applicable' | 'awaiting_pickup' | 'picked_up' | 'expired' }
export type StoreOrder = {
  id: string; checkoutId: string | null; buyerId: string; customerName: string; paystackReference: string; status: 'pending' | 'paid' | 'cancelled'
  amountKobo: string; createdAt: string; paidAt: string | null; updatedAt: string; lines: StoreOrderLine[]; reports: StoreOrderReport[]
  paymentPlan: 'full' | 'deposit'; depositAmountKobo: string | null; reservationExpiresAt: string | null
  customerOrderCount: number; customerTotalPaidKobo: string; customerRecentOrders: { id: string; reference: string; status: string; amountKobo: string; createdAt: string }[]
}

export async function listStoreOrders(): Promise<StoreOrder[]> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('staff', 'owner')
  const rows = await withDatabaseRetry(() => db.select({
    orderId: orders.id, checkoutId: orders.checkoutId, buyerId: orders.buyerId, customerName: profiles.fullName,
    reference: sql<string>`coalesce(${checkouts.paystackReference}, ${orders.paystackReference})`, status: orders.status, amountKobo: orders.amountKobo,
    paymentPlan: checkouts.paymentPlan, depositAmountKobo: checkouts.depositAmountKobo,
    reservationExpiresAt: reservations.expiresAt,
    createdAt: orders.createdAt, paidAt: orders.paidAt, updatedAt: orders.updatedAt,
    title: listings.title, quantity: orders.quantity, unit: listings.unit, unitPriceKobo: orders.unitPriceKobo,
    lineAmountKobo: orders.amountKobo, pickupStatus: orders.pickupStatus,
  }).from(orders)
    .innerJoin(profiles, and(eq(profiles.id, orders.buyerId), eq(profiles.storeId, orders.storeId)))
    .innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .leftJoin(checkouts, and(eq(checkouts.id, orders.checkoutId), eq(checkouts.storeId, orders.storeId)))
    .leftJoin(reservations, and(eq(reservations.checkoutId, orders.checkoutId), eq(reservations.storeId, orders.storeId)))
    .where(eq(orders.storeId, current.storeId)).orderBy(desc(orders.createdAt)))
  const reportRows = await withDatabaseRetry(() => db.select({ orderId: orderReports.orderId, id: orderReports.id, note: orderReports.note,
    status: orderReports.status, createdAt: orderReports.createdAt, reporterName: profiles.fullName })
    .from(orderReports).innerJoin(profiles, and(eq(profiles.id, orderReports.reporterId), eq(profiles.storeId, orderReports.storeId)))
    .where(eq(orderReports.storeId, current.storeId)).orderBy(desc(orderReports.createdAt)))
  const reportMap = new Map<string, StoreOrderReport[]>()
  for (const report of reportRows) reportMap.set(report.orderId, [...(reportMap.get(report.orderId) ?? []), {
    id: report.id, note: report.note, status: report.status, createdAt: report.createdAt.toISOString(), reporterName: report.reporterName,
  }])
  const grouped = new Map<string, StoreOrder>()
  for (const row of rows) {
    const groupId = row.checkoutId ?? `legacy:${row.orderId}`
    let order = grouped.get(groupId)
    if (!order) {
      order = { id: groupId, checkoutId: row.checkoutId, buyerId: row.buyerId, customerName: row.customerName, paystackReference: row.reference,
        status: row.status, amountKobo: '0', createdAt: row.createdAt.toISOString(), paidAt: row.paidAt?.toISOString() ?? null,
        updatedAt: row.updatedAt.toISOString(), lines: [], reports: [], paymentPlan: row.paymentPlan ?? 'full',
        depositAmountKobo: row.depositAmountKobo?.toString() ?? null, reservationExpiresAt: row.reservationExpiresAt?.toISOString() ?? null,
        customerOrderCount: 0, customerTotalPaidKobo: '0', customerRecentOrders: [] }
      grouped.set(groupId, order)
    }
    order.amountKobo = (BigInt(order.amountKobo) + row.amountKobo).toString()
    order.lines.push({ id: row.orderId, title: row.title, quantity: row.quantity, unit: row.unit,
      unitPriceKobo: row.unitPriceKobo.toString(), amountKobo: row.lineAmountKobo.toString(), paystackReference: row.reference,
      pickupStatus: row.pickupStatus })
    order.reports.push(...(reportMap.get(row.orderId) ?? []))
  }
  const result = [...grouped.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const byBuyer = new Map<string, StoreOrder[]>()
  for (const item of result) byBuyer.set(item.buyerId, [...(byBuyer.get(item.buyerId) ?? []), item])
  for (const item of result) {
    const customerOrders = byBuyer.get(item.buyerId) ?? []
    const paid = customerOrders.filter((entry) => entry.status === 'paid')
    item.customerOrderCount = paid.length
    item.customerTotalPaidKobo = paid.reduce((sum, entry) => sum + BigInt(entry.amountKobo), BigInt(0)).toString()
    item.customerRecentOrders = customerOrders.slice(0, 5).map((entry) => ({ id: entry.id, reference: entry.paystackReference,
      status: entry.status, amountKobo: entry.amountKobo, createdAt: entry.createdAt }))
  }
  return result
}

export async function updateStoreOrderStatus(checkoutId: string, status: 'paid' | 'cancelled'): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('staff', 'owner')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(checkoutId)) throw new Error('Invalid checkout.')
  const changed = await withDatabaseRetry(() => db.execute(sql`
    with changed_checkout as (
      update ${checkouts} set status = ${status}, paid_at = ${status === 'paid' ? sql`now()` : sql`null`}
      where ${checkouts.id} = ${checkoutId} and ${checkouts.storeId} = ${current.storeId} and ${checkouts.status} = 'pending' and ${checkouts.paymentPlan} = 'full'
        and exists (select 1 from ${orders} where ${orders.checkoutId} = ${checkouts.id} and ${orders.storeId} = ${current.storeId})
        and not exists (select 1 from ${orders} where ${orders.checkoutId} = ${checkouts.id} and ${orders.storeId} = ${current.storeId} and ${orders.status} <> 'pending')
      returning ${checkouts.id}
    ), changed_orders as (
      update ${orders} set status = ${status}, pickup_status = ${status === 'paid' ? 'awaiting_pickup' : 'not_applicable'},
        paid_at = ${status === 'paid' ? sql`now()` : sql`null`}, updated_at = now()
      from changed_checkout where ${orders.checkoutId} = changed_checkout.id and ${orders.storeId} = ${current.storeId}
      returning ${orders.id}, ${orders.storeId}, ${orders.sellerId}, ${orders.checkoutId}, ${orders.amountKobo}, ${orders.feeKobo}
    ), earned as (
      insert into ${farmerEarnings} (store_id, seller_id, order_id, checkout_id, gross_kobo, commission_kobo, net_kobo)
      select changed_orders.store_id, changed_orders.seller_id, changed_orders.id, changed_orders.checkout_id,
        changed_orders.amount_kobo, changed_orders.fee_kobo, changed_orders.amount_kobo - changed_orders.fee_kobo
      from changed_orders inner join ${checkouts} on ${checkouts.id} = changed_orders.checkout_id
      where ${checkouts.paymentMode} = 'paystack_test' and ${status === 'paid'}
      on conflict (order_id) do nothing
      returning seller_id, store_id, net_kobo
    ), wallets as (
      update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} + earnings.total_net
      from (select seller_id, store_id, sum(net_kobo) as total_net from earned group by seller_id, store_id) earnings
      where ${profiles.id} = earnings.seller_id and ${profiles.storeId} = earnings.store_id
      returning ${profiles.id}
    ), changed_reservations as (
      update ${reservations} set status = 'cancelled'
      from changed_checkout where ${reservations.checkoutId} = changed_checkout.id and ${reservations.storeId} = ${current.storeId} and ${status === 'cancelled'}
      returning ${reservations.id}
    ) select id from changed_orders
  `))
  if (!changed.rows.length) throw new Error('This pending checkout could not be updated.')
  revalidatePath('/app/staff/orders')
  revalidatePath('/app/reservations')
  revalidatePath('/app/staff/payouts')
  revalidatePath('/app/earnings')
}

export async function markOrderPickedUp(orderId: string): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  if (current.role !== 'farmer' && current.role !== 'staff' && current.role !== 'owner') {
    throw new Error('You are not allowed to update pickup status.')
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) {
    throw new Error('Invalid order item.')
  }
  const conditions = [eq(orders.id, orderId), eq(orders.storeId, current.storeId), eq(orders.status, 'paid' as const),
    eq(orders.pickupStatus, 'awaiting_pickup' as const)]
  if (current.role === 'farmer') conditions.push(eq(orders.sellerId, current.user.id))
  const updated = await withDatabaseRetry(() => db.execute(sql`
    with picked as (
      update ${orders} set pickup_status = 'picked_up', updated_at = now()
      where ${sql.join(conditions, sql` and `)}
        and (not exists (select 1 from ${checkouts} where ${checkouts.id} = ${orders.checkoutId} and ${checkouts.paymentPlan} = 'deposit')
          or exists (select 1 from ${reservations} where ${reservations.checkoutId} = ${orders.checkoutId} and ${reservations.status} = 'confirmed' and ${reservations.expiresAt} > now()))
      returning ${orders.id}, ${orders.storeId}, ${orders.sellerId}, ${orders.checkoutId}, ${orders.amountKobo}, ${orders.feeKobo}
    ), earned as (
      insert into ${farmerEarnings} (store_id, seller_id, order_id, checkout_id, gross_kobo, commission_kobo, net_kobo)
      select picked.store_id, picked.seller_id, picked.id, picked.checkout_id, picked.amount_kobo, picked.fee_kobo, picked.amount_kobo - picked.fee_kobo
      from picked inner join ${checkouts} on ${checkouts.id} = picked.checkout_id and ${checkouts.paymentPlan} = 'deposit'
      on conflict (order_id) do nothing returning store_id, seller_id, net_kobo
    ), wallet as (
      update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} + earned.net_kobo
      from earned where ${profiles.id} = earned.seller_id and ${profiles.storeId} = earned.store_id returning ${profiles.id}
    ), completed as (
      update ${reservations} set status = 'completed'
      from picked where ${reservations.checkoutId} = picked.checkout_id and ${reservations.status} = 'confirmed'
        and not exists (select 1 from ${orders} where ${orders.checkoutId} = picked.checkout_id and ${orders.status} = 'paid' and ${orders.pickupStatus} = 'awaiting_pickup')
      returning ${reservations.id}
    ) select id from picked
  `))
  if (!updated.rows.length) {
    const accessConditions = [eq(orders.id, orderId), eq(orders.storeId, current.storeId)]
    if (current.role === 'farmer') accessConditions.push(eq(orders.sellerId, current.user.id))
    const [existing] = await withDatabaseRetry(() => db.select({ status: orders.status, pickupStatus: orders.pickupStatus })
      .from(orders).where(and(...accessConditions)).limit(1))
    if (existing?.status === 'paid' && existing.pickupStatus === 'picked_up') return
    throw new Error('This item is not awaiting pickup or is outside your access.')
  }
  revalidatePath('/app')
  revalidatePath('/app/staff/orders')
  revalidatePath('/app/reservations')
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

export type CartItem = { listingId: string; quantity: number }

export async function createPaystackCheckout(items: CartItem[]): Promise<string> {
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
  const lines = selected.map((listing) => {
    const quantity = quantities.get(listing.id)!
    const amountKobo = listing.priceKobo * BigInt(quantity)
    const feeKobo = (amountKobo * BigInt(10) + BigInt(50)) / BigInt(100)
    return { id: randomUUID(), storeId: current.storeId, listingId: listing.id, checkoutId: '', buyerId: current.user.id,
      sellerId: listing.sellerId, quantity, unitPriceKobo: listing.priceKobo, amountKobo, feeKobo,
      status: 'pending' as const, paystackReference: `LINE-${randomUUID()}` }
  })
  const amountKobo = lines.reduce((sum, line) => sum + line.amountKobo, BigInt(0))
  const feeKobo = BigInt(0)
  const checkoutId = randomUUID()
  const paystackReference = `AGM-${randomUUID()}`
  for (const line of lines) line.checkoutId = checkoutId
  await withDatabaseRetry(() => db.batch([
    db.insert(checkouts).values({ id: checkoutId, storeId: current.storeId, buyerId: current.user.id, amountKobo, feeKobo, status: 'pending', paymentMode: 'paystack_test', paystackReference }),
    db.insert(orders).values(lines),
  ]))
  revalidatePath('/app/reservations')
  return checkoutId
}

export async function initializePaystackCheckout(checkoutId: string, purpose: 'full' | 'deposit' | 'balance' = 'full'): Promise<{ authorizationUrl: string }> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const secretKey = requirePaystackTestKey()
  if (!/^[0-9a-f-]{36}$/i.test(checkoutId)) throw new Error('Invalid checkout.')
  let [checkout] = await withDatabaseRetry(() => db.select().from(checkouts)
    .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1))
  if (checkout?.paymentMode === 'demo' && checkout.status === 'pending') {
    const [upgraded] = await withDatabaseRetry(() => db.update(checkouts)
      .set({ paymentMode: 'paystack_test', paystackReference: `AGM-${randomUUID()}` })
      .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id),
        eq(checkouts.paymentMode, 'demo'), eq(checkouts.status, 'pending')))
      .returning())
    checkout = upgraded ?? (await withDatabaseRetry(() => db.select().from(checkouts)
      .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1)))[0]
  }
  if (!checkout || checkout.paymentMode !== 'paystack_test' || checkout.status !== 'pending' || !checkout.paystackReference) {
    throw new Error('This Paystack checkout is no longer available.')
  }
  const [paidFull] = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id }).from(paymentAttempts)
    .where(and(eq(paymentAttempts.checkoutId, checkout.id), eq(paymentAttempts.purpose, 'full'), eq(paymentAttempts.status, 'paid'))).limit(1))
  const [paidDeposit] = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id }).from(paymentAttempts)
    .where(and(eq(paymentAttempts.checkoutId, checkout.id), eq(paymentAttempts.purpose, 'deposit'), eq(paymentAttempts.status, 'paid'))).limit(1))
  let amountKobo: bigint
  if (purpose === 'full') {
    if (paidFull || paidDeposit) throw new Error('A payment has already started for this checkout. Refresh to see its status.')
    amountKobo = checkout.amountKobo + checkout.feeKobo
  } else if (purpose === 'deposit') {
    if (paidFull || paidDeposit) throw new Error('A payment has already started for this checkout. Refresh to see its status.')
    amountKobo = (checkout.amountKobo + checkout.feeKobo + BigInt(2)) / BigInt(5)
    if (amountKobo <= BigInt(0)) amountKobo = BigInt(1)
    if (amountKobo >= checkout.amountKobo + checkout.feeKobo) throw new Error('This basket is too small for a separate deposit.')
  } else {
    const [reservation] = await withDatabaseRetry(() => db.select().from(reservations)
      .where(and(eq(reservations.checkoutId, checkout.id), eq(reservations.storeId, current.storeId), eq(reservations.buyerId, current.user.id), eq(reservations.status, 'confirmed'))).limit(1))
    if (!paidDeposit || !reservation?.expiresAt || reservation.expiresAt <= new Date() || checkout.balancePaidAt) {
      throw new Error('There is no active deposit reservation with a balance due.')
    }
    amountKobo = checkout.amountKobo + checkout.feeKobo - (checkout.depositAmountKobo ?? BigInt(0))
  }
  const [otherPending] = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id }).from(paymentAttempts)
    .where(and(eq(paymentAttempts.checkoutId, checkout.id), eq(paymentAttempts.status, 'pending'), sql`${paymentAttempts.purpose} <> ${purpose}`)).limit(1))
  if (otherPending) throw new Error('Another payment attempt is still active. Return from that Paystack checkout before choosing a different option.')
  let [attempt] = await withDatabaseRetry(() => db.select().from(paymentAttempts)
    .where(and(eq(paymentAttempts.checkoutId, checkout.id), eq(paymentAttempts.purpose, purpose), eq(paymentAttempts.status, 'pending')))
    .orderBy(desc(paymentAttempts.createdAt)).limit(1))
  if (!attempt) {
    const reference = `AGM-${randomUUID()}`
    ;[attempt] = await withDatabaseRetry(() => db.insert(paymentAttempts).values({ storeId: checkout.storeId, checkoutId: checkout.id,
      reference, purpose, amountKobo }).returning())
  } else if (attempt.amountKobo !== amountKobo) {
    throw new Error('The pending payment amount changed. Contact support before trying again.')
  }
  if (purpose === 'full') await withDatabaseRetry(() => db.update(checkouts).set({ paymentPlan: 'full', depositAmountKobo: null })
    .where(and(eq(checkouts.id, checkout.id), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id), eq(checkouts.status, 'pending'))))
  if (purpose === 'deposit') await withDatabaseRetry(() => db.update(checkouts).set({ paymentPlan: 'deposit', depositAmountKobo: amountKobo })
    .where(and(eq(checkouts.id, checkout.id), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id), eq(checkouts.status, 'pending'))))
  let baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? ''
  if (!baseUrl && process.env.NODE_ENV === 'development') {
    const requestHeaders = await headers()
    const requestOrigin = requestHeaders.get('origin')
    const requestHost = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host')
    const requestProtocol = requestHeaders.get('x-forwarded-proto') ?? (requestHost?.startsWith('localhost') || requestHost?.startsWith('127.0.0.1') ? 'http' : 'https')
    baseUrl = requestOrigin || (requestHost ? `${requestProtocol}://${requestHost}` : 'http://localhost:3000')
  }
  if (!baseUrl) throw new Error('Set NEXT_PUBLIC_SITE_URL to your application URL before taking payments.')
  const callbackUrl = buildPaystackCallbackUrl(baseUrl)
  const authorizationUrl = await initializePaystackTransaction({
    secretKey, email: current.profile.email, amountKobo,
    reference: attempt.reference, callbackUrl,
  })
  return { authorizationUrl }
}

export async function getCheckout(checkoutId: string) {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts)
    .where(and(eq(checkouts.id, checkoutId), eq(checkouts.storeId, current.storeId), eq(checkouts.buyerId, current.user.id))).limit(1))
  if (!checkout) throw new Error('Order not found.')
  const lines = await withDatabaseRetry(() => db.select({ id: orders.id, listingId: orders.listingId, title: listings.title,
    quantity: orders.quantity, unit: listings.unit, unitPriceKobo: orders.unitPriceKobo, amountKobo: orders.amountKobo,
    state: listings.state, sellerName: profiles.fullName, pickupStatus: orders.pickupStatus })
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
    reservation: reservation ? { ...reservation, createdAt: reservation.createdAt.toISOString(), expiresAt: reservation.expiresAt?.toISOString() ?? null } : null,
    attempts: (await withDatabaseRetry(() => db.select({ purpose: paymentAttempts.purpose, status: paymentAttempts.status,
      amountKobo: paymentAttempts.amountKobo, paidAt: paymentAttempts.paidAt }).from(paymentAttempts)
      .where(and(eq(paymentAttempts.checkoutId, checkout.id), eq(paymentAttempts.storeId, current.storeId))).orderBy(desc(paymentAttempts.createdAt))))
      .map((attempt) => ({ ...attempt, amountKobo: attempt.amountKobo.toString(), paidAt: attempt.paidAt?.toISOString() ?? null })),
    refunds: (await withDatabaseRetry(() => db.select({ amountKobo: paymentRefunds.amountKobo, status: paymentRefunds.status,
      reason: paymentRefunds.reason, createdAt: paymentRefunds.createdAt }).from(paymentRefunds)
      .where(and(eq(paymentRefunds.checkoutId, checkout.id), eq(paymentRefunds.storeId, current.storeId))).orderBy(desc(paymentRefunds.createdAt))))
      .map((refund) => ({ ...refund, amountKobo: refund.amountKobo.toString(), createdAt: refund.createdAt.toISOString() })),
  }
}

export async function listMyDepositReservations() {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await getCurrentUser()
  const rows = await withDatabaseRetry(() => db.select({ id: reservations.id, checkoutId: reservations.checkoutId,
    expiresAt: reservations.expiresAt, status: reservations.status, amountKobo: checkouts.amountKobo, feeKobo: checkouts.feeKobo,
    depositKobo: checkouts.depositAmountKobo, balancePaidAt: checkouts.balancePaidAt })
    .from(reservations).innerJoin(checkouts, and(eq(checkouts.id, reservations.checkoutId), eq(checkouts.storeId, reservations.storeId)))
    .where(and(eq(reservations.storeId, current.storeId), eq(reservations.buyerId, current.user.id), eq(reservations.status, 'confirmed'),
      eq(checkouts.paymentPlan, 'deposit'), sql`${reservations.expiresAt} > now()`)).orderBy(reservations.expiresAt).limit(20))
  return rows.map((row) => ({ ...row, expiresAt: row.expiresAt?.toISOString() ?? null,
    totalKobo: (row.amountKobo + row.feeKobo).toString(), depositKobo: (row.depositKobo ?? BigInt(0)).toString(),
    balanceKobo: (row.amountKobo + row.feeKobo - (row.depositKobo ?? BigInt(0))).toString() }))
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

export async function getFarmerPayoutPageData() {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer')
  const [account] = await withDatabaseRetry(() => db.select({ bankName: sellerPayoutAccounts.bankName,
    accountLast4: sellerPayoutAccounts.accountLast4, configured: sellerPayoutAccounts.paystackRecipientCode })
    .from(sellerPayoutAccounts).where(and(eq(sellerPayoutAccounts.storeId, current.storeId), eq(sellerPayoutAccounts.sellerId, current.user.id))).limit(1))
  const earnings = await withDatabaseRetry(() => db.select({ gross: sql<bigint>`coalesce(sum(${farmerEarnings.grossKobo}), 0)`,
    commission: sql<bigint>`coalesce(sum(${farmerEarnings.commissionKobo}), 0)`, net: sql<bigint>`coalesce(sum(${farmerEarnings.netKobo}), 0)` })
    .from(farmerEarnings).where(and(eq(farmerEarnings.storeId, current.storeId), eq(farmerEarnings.sellerId, current.user.id))))
  const requests = await withDatabaseRetry(() => db.select().from(payoutRequests)
    .where(and(eq(payoutRequests.storeId, current.storeId), eq(payoutRequests.sellerId, current.user.id)))
    .orderBy(desc(payoutRequests.requestedAt)).limit(30))
  const sales = await withDatabaseRetry(() => db.select({ id: farmerEarnings.id, title: listings.title, quantity: orders.quantity,
    grossKobo: farmerEarnings.grossKobo, commissionKobo: farmerEarnings.commissionKobo, netKobo: farmerEarnings.netKobo,
    paidAt: farmerEarnings.createdAt })
    .from(farmerEarnings).innerJoin(orders, and(eq(orders.id, farmerEarnings.orderId), eq(orders.storeId, farmerEarnings.storeId)))
    .innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .where(and(eq(farmerEarnings.storeId, current.storeId), eq(farmerEarnings.sellerId, current.user.id)))
    .orderBy(desc(farmerEarnings.createdAt)).limit(50))
  return { account: account ? { bankName: account.bankName, accountLast4: account.accountLast4, configured: Boolean(account.configured) } : null,
    availableKobo: current.profile.availablePayoutKobo.toString(), grossKobo: (earnings[0]?.gross ?? BigInt(0)).toString(),
    commissionKobo: (earnings[0]?.commission ?? BigInt(0)).toString(), netKobo: (earnings[0]?.net ?? BigInt(0)).toString(),
    requests: requests.map((request) => ({ ...request, amountKobo: request.amountKobo.toString() })),
    sales: sales.map((sale) => ({ ...sale, grossKobo: sale.grossKobo.toString(), commissionKobo: sale.commissionKobo.toString(),
      netKobo: sale.netKobo.toString(), paidAt: sale.paidAt.toISOString() })) }
}

export async function listOwnerPayoutRequests() {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('owner')
  return withDatabaseRetry(() => db.select({ id: payoutRequests.id, sellerId: payoutRequests.sellerId,
    sellerName: profiles.fullName, amountKobo: payoutRequests.amountKobo, status: payoutRequests.status,
    bankName: sellerPayoutAccounts.bankName, accountLast4: sellerPayoutAccounts.accountLast4,
    requestedAt: payoutRequests.requestedAt, transferReference: payoutRequests.transferReference,
    failureReason: payoutRequests.failureReason })
    .from(payoutRequests).innerJoin(profiles, and(eq(profiles.id, payoutRequests.sellerId), eq(profiles.storeId, payoutRequests.storeId)))
    .leftJoin(sellerPayoutAccounts, and(eq(sellerPayoutAccounts.sellerId, payoutRequests.sellerId), eq(sellerPayoutAccounts.storeId, payoutRequests.storeId)))
    .where(eq(payoutRequests.storeId, current.storeId)).orderBy(desc(payoutRequests.requestedAt)).limit(100))
}

export async function saveFarmerPayoutAccountAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer')
  const accountNumber = String(formData.get('accountNumber') ?? '').trim()
  const bankCode = String(formData.get('bankCode') ?? '').trim()
  if (!/^\d{10}$/.test(accountNumber) || !/^\d{3,10}$/.test(bankCode)) return errorState('Enter a 10-digit account number and valid Paystack bank code.')
  try {
    const secretKey = requirePaystackTestKey()
    const recipient = await createPaystackTransferRecipient({ secretKey, name: current.profile.fullName,
      email: current.profile.email, accountNumber, bankCode })
    await withDatabaseRetry(() => db.insert(sellerPayoutAccounts).values({ storeId: current.storeId, sellerId: current.user.id,
      paystackSubaccountCode: null, paystackRecipientCode: recipient.recipientCode, bankName: recipient.bankName,
      accountLast4: recipient.accountLast4 }).onConflictDoUpdate({ target: sellerPayoutAccounts.sellerId,
        set: { paystackSubaccountCode: null, paystackRecipientCode: recipient.recipientCode, bankName: recipient.bankName, accountLast4: recipient.accountLast4 } }))
    revalidatePath('/app/earnings')
    return successState('Payout account saved with Paystack. The full account number was not stored by Argomart.')
  } catch (error) { return errorState(error instanceof Error ? error.message : 'Could not save the payout account.') }
}

export async function requestFarmerPayoutAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('farmer')
  const amountText = String(formData.get('amountNaira') ?? '').trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amountText)
  if (!match) return errorState('Enter a valid payout amount in naira.')
  const amount = BigInt(match[1]) * BigInt(100) + BigInt((match[2] ?? '').padEnd(2, '0') || '0')
  if (amount <= BigInt(0)) return errorState('Payout amount must be greater than zero.')
  const [account] = await withDatabaseRetry(() => db.select({ id: sellerPayoutAccounts.sellerId }).from(sellerPayoutAccounts)
    .where(and(eq(sellerPayoutAccounts.storeId, current.storeId), eq(sellerPayoutAccounts.sellerId, current.user.id), sql`${sellerPayoutAccounts.paystackRecipientCode} is not null`)).limit(1))
  if (!account) return errorState('Add and verify your payout account first.')
  const transferReference = `agmtr_${randomUUID().replaceAll('-', '')}`
  const created = await withDatabaseRetry(() => db.execute(sql`
    with reserved as (
      update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} - ${amount}
      where ${profiles.id} = ${current.user.id} and ${profiles.storeId} = ${current.storeId} and ${profiles.availablePayoutKobo} >= ${amount}
      returning ${profiles.id}, ${profiles.storeId}
    )
    insert into ${payoutRequests} (store_id, seller_id, amount_kobo, status, transfer_reference)
    select reserved.store_id, reserved.id, ${amount}, 'requested', ${transferReference} from reserved
    returning id
  `))
  if (!created.rows.length) return errorState('The requested amount is above your available payout balance.')
  revalidatePath('/app/earnings')
  revalidatePath('/app/staff/payouts')
  return successState('Payout request submitted. The store owner will review and send it through Paystack.')
}

export async function initiateFarmerPayoutAction(requestId: string, _previous: FormState, _formData: FormData): Promise<FormState> {
  void _previous
  void _formData
  const { db, withDatabaseRetry } = await import('@/src/db')
  const current = await requireRole('owner')
  if (!/^[0-9a-f-]{36}$/i.test(requestId)) return errorState('Invalid payout request.')
  const [request] = await withDatabaseRetry(() => db.select().from(payoutRequests)
    .where(and(eq(payoutRequests.id, requestId), eq(payoutRequests.storeId, current.storeId), inArray(payoutRequests.status, ['requested', 'failed']))).limit(1))
  if (!request) return errorState('This payout request is no longer available to process.')
  const [account] = await withDatabaseRetry(() => db.select({ recipientCode: sellerPayoutAccounts.paystackRecipientCode })
    .from(sellerPayoutAccounts).where(and(eq(sellerPayoutAccounts.storeId, current.storeId), eq(sellerPayoutAccounts.sellerId, request.sellerId))).limit(1))
  if (!account?.recipientCode) return errorState('The farmer has not configured a Paystack payout recipient.')
  const [claimed] = await withDatabaseRetry(() => db.update(payoutRequests).set({ status: 'processing', failureReason: null, updatedAt: new Date() })
    .where(and(eq(payoutRequests.id, request.id), eq(payoutRequests.storeId, current.storeId), inArray(payoutRequests.status, ['requested', 'failed'])))
    .returning({ id: payoutRequests.id }))
  if (!claimed) return errorState('Another owner is already processing this payout.')
  try {
    const result = await initiatePaystackTransfer({ secretKey: requirePaystackTestKey(), recipientCode: account.recipientCode,
      amountKobo: request.amountKobo, reference: request.transferReference, reason: `Argomart farmer payout ${request.id.slice(0, 8)}` })
    await withDatabaseRetry(() => db.update(payoutRequests).set({ status: result.status === 'success' ? 'paid' : 'processing',
      paystackTransferCode: result.transferCode, paidAt: result.status === 'success' ? new Date() : null, updatedAt: new Date() })
      .where(and(eq(payoutRequests.id, request.id), eq(payoutRequests.status, 'processing'))))
    revalidatePath('/app/staff/payouts')
    revalidatePath('/app/earnings')
    return successState(result.status === 'success' ? 'Paystack completed this payout.' : `Paystack accepted the transfer (${result.status}); waiting for its final status.`)
  } catch (error) {
    if (error instanceof PaystackRejectedError) {
      await withDatabaseRetry(() => db.execute(sql`
        with failed as (
          update ${payoutRequests} set status = 'failed', failure_reason = ${error.message}, updated_at = now()
          where ${payoutRequests.id} = ${request.id} and ${payoutRequests.storeId} = ${current.storeId} and ${payoutRequests.status} = 'processing'
          returning seller_id, store_id, amount_kobo
        )
        update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} + failed.amount_kobo
        from failed where ${profiles.id} = failed.seller_id and ${profiles.storeId} = failed.store_id
      `))
    }
    revalidatePath('/app/staff/payouts')
    return errorState(error instanceof Error ? error.message : 'Payout status is uncertain. Check Paystack before retrying.')
  }
}
