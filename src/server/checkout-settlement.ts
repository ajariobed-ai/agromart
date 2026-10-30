import 'server-only'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { and, eq, sql } from 'drizzle-orm'
import { checkouts, farmerEarnings, listings, orders, profiles, reservations, paymentAttempts, paymentRefunds,
  paymentEmailOutbox, stores } from '@/src/db/schema'
import { pickupStatusForNewlyPaidOrder } from '@/lib/order-pickup'
import { initiatePaystackRefund, isSuccessfulPaystackPayment, PaystackRejectedError, requirePaystackTestKey, verifyPaystackTransaction } from './paystack'
import { allocateKobo } from '@/lib/deposit-allocation'
import { dispatchPaymentEmail, type PaymentEmailPayload } from './resend'

export type CheckoutPaymentMode = 'paystack_test'

type PaymentEmailType = 'reservation_deposit' | 'pickup_ready'

async function preparePaymentEmail(input: {
  checkout: typeof checkouts.$inferSelect
  type: PaymentEmailType
  amountPaidKobo: bigint
  paidAt: Date
  reference: string
  paymentAttemptId: string | null
  reservationDeadline: Date | null
}): Promise<{ values: typeof paymentEmailOutbox.$inferInsert; eventKey: string } | null> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [buyer, store] = await Promise.all([
    withDatabaseRetry(() => db.select({ name: profiles.fullName, email: profiles.email }).from(profiles)
      .where(and(eq(profiles.id, input.checkout.buyerId), eq(profiles.storeId, input.checkout.storeId))).limit(1)),
    withDatabaseRetry(() => db.select({ name: stores.name }).from(stores).where(eq(stores.id, input.checkout.storeId)).limit(1)),
  ])
  if (!buyer[0]?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer[0].email) || !store[0]) return null
  const lines = await withDatabaseRetry(() => db.select({ title: listings.title, quantity: orders.quantity, unit: listings.unit,
    amountKobo: orders.amountKobo, sellerName: profiles.fullName, sellerPhone: profiles.phone, pickupArea: listings.state })
    .from(orders).innerJoin(listings, and(eq(listings.id, orders.listingId), eq(listings.storeId, orders.storeId)))
    .innerJoin(profiles, and(eq(profiles.id, orders.sellerId), eq(profiles.storeId, orders.storeId)))
    .where(and(eq(orders.checkoutId, input.checkout.id), eq(orders.storeId, input.checkout.storeId))))
  if (!lines.length) return null
  const [depositAttempt] = input.type === 'pickup_ready' ? await withDatabaseRetry(() => db.select({ reference: paymentAttempts.reference,
    amountKobo: paymentAttempts.amountKobo, paidAt: paymentAttempts.paidAt }).from(paymentAttempts)
    .where(and(eq(paymentAttempts.checkoutId, input.checkout.id), eq(paymentAttempts.storeId, input.checkout.storeId),
      eq(paymentAttempts.purpose, 'deposit'), eq(paymentAttempts.status, 'paid'))).limit(1)) : []
  const totalKobo = input.checkout.amountKobo + input.checkout.feeKobo
  let orderUrl: string | null = null
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null
    if (site && (site.protocol === 'https:' || site.protocol === 'http:')) {
      orderUrl = new URL(`/app/reservations?checkout=${encodeURIComponent(input.checkout.id)}`, site.origin).toString()
    }
  } catch { orderUrl = null }
  const payload: PaymentEmailPayload = {
    buyerName: buyer[0].name,
    storeName: store[0].name,
    items: lines.map((line) => ({ title: line.title, quantity: line.quantity, unit: line.unit,
      amountKobo: line.amountKobo.toString(), sellerName: line.sellerName, sellerPhone: line.sellerPhone,
      pickupArea: line.pickupArea })),
    totalKobo: totalKobo.toString(), amountPaidKobo: input.amountPaidKobo.toString(), paidAt: input.paidAt.toISOString(),
    reference: input.reference, balanceDueKobo: input.type === 'reservation_deposit'
      ? (totalKobo - input.amountPaidKobo).toString() : '0',
    reservationDeadline: input.reservationDeadline?.toISOString() ?? null,
    priorDeposit: depositAttempt?.paidAt ? { reference: depositAttempt.reference, amountKobo: depositAttempt.amountKobo.toString(),
      paidAt: depositAttempt.paidAt.toISOString() } : null,
    orderUrl,
  }
  const eventKey = `${input.type === 'reservation_deposit' ? 'reservation-deposit' : 'pickup-ready'}:${input.paymentAttemptId ? `payment:${input.paymentAttemptId}` : `checkout:${input.checkout.id}`}`
  return { eventKey, values: { storeId: input.checkout.storeId, checkoutId: input.checkout.id,
    paymentAttemptId: input.paymentAttemptId, eventKey, emailType: input.type, recipientEmail: buyer[0].email, payload } }
}
async function dispatchEmailWithoutAffectingPayment(eventKey: string): Promise<void> {
  try { await dispatchPaymentEmail(eventKey) } catch (error) {
    console.error('Payment email dispatch was deferred.', error instanceof Error ? error.message : 'Unknown email error.')
  }
}

export async function settlePaymentAttempt(reference: string, paidAtInput: string | null): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [attempt] = await withDatabaseRetry(() => db.select().from(paymentAttempts).where(eq(paymentAttempts.reference, reference)).limit(1))
  if (!attempt) throw new Error('Payment attempt not found.')
  if (attempt.status === 'paid') return
  if (attempt.status !== 'pending') throw new Error('This payment attempt is no longer valid.')
  const paidAt = paidAtInput ? new Date(paidAtInput) : null
  if (!paidAt || !Number.isFinite(paidAt.getTime())) throw new Error('Paystack did not return a valid payment time.')
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts).where(
    and(eq(checkouts.id, attempt.checkoutId), eq(checkouts.storeId, attempt.storeId), eq(checkouts.paymentMode, 'paystack_test'))
  ).limit(1))
  if (!checkout) throw new Error('Checkout not found.')
  if (attempt.purpose === 'full') {
    if (checkout.paymentPlan !== 'full') throw new Error('Full payment does not match this checkout.')
    await settleCheckout(checkout.id, 'paystack_test', undefined, paidAt, attempt.id)
    return
  }
  if (attempt.purpose === 'deposit') {
    await settleDepositAttempt(checkout.id, attempt.id, paidAt)
    return
  }
  await settleBalanceAttempt(checkout.id, attempt.id, paidAt)
}

async function settleDepositAttempt(checkoutId: string, attemptId: string, paidAt: Date): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts).where(eq(checkouts.id, checkoutId)).limit(1))
  if (!checkout || checkout.status !== 'pending' || checkout.paymentPlan !== 'deposit') throw new Error('This deposit reservation is no longer available.')
  const lines = await withDatabaseRetry(() => db.select({ id: orders.id, listingId: orders.listingId, quantity: orders.quantity, amountKobo: orders.amountKobo })
    .from(orders).where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, checkout.storeId), eq(orders.status, 'pending'))))
  if (!lines.length) throw new Error('This checkout has no reservable items.')
  const [attempt] = await withDatabaseRetry(() => db.select({ amountKobo: paymentAttempts.amountKobo, reference: paymentAttempts.reference }).from(paymentAttempts)
    .where(eq(paymentAttempts.id, attemptId)).limit(1))
  if (!attempt) throw new Error('Deposit attempt not found.')
  const shares = allocateKobo(attempt.amountKobo, lines)
  const deadline = new Date(paidAt.getTime() + 24 * 60 * 60 * 1000)
  const emailEntry = await preparePaymentEmail({ checkout, type: 'reservation_deposit', amountPaidKobo: attempt.amountKobo,
    paidAt, reference: attempt.reference, paymentAttemptId: attemptId, reservationDeadline: deadline })
  try {
    await withDatabaseRetry(() => db.batch([
      db.execute(sql`with claimed as (update ${paymentAttempts} set status = 'paid', paid_at = ${paidAt}
        where ${paymentAttempts.id} = ${attemptId} and ${paymentAttempts.status} = 'pending' returning ${paymentAttempts.id})
        select 1 / (select count(*)::int from claimed)`),
      ...lines.map((line) => db.execute(sql`
        with updated as (update ${listings} set available_quantity = available_quantity - ${line.quantity},
          quantity_text = (available_quantity - ${line.quantity})::text || ' ' || unit || case when available_quantity - ${line.quantity} = 1 then '' else 's' end || ' available'
          where ${listings.id} = ${line.listingId} and ${listings.storeId} = ${checkout.storeId} and available_quantity >= ${line.quantity}
          returning ${listings.id}) select 1 / (select count(*)::int from updated)`)),
      ...lines.map((line) => db.update(orders).set({ depositShareKobo: shares.get(line.id) ?? BigInt(0) })
        .where(and(eq(orders.id, line.id), eq(orders.storeId, checkout.storeId), eq(orders.status, 'pending')))),
      db.insert(reservations).values({ storeId: checkout.storeId, checkoutId: checkout.id, buyerId: checkout.buyerId,
        status: 'confirmed', createdAt: paidAt, expiresAt: deadline }).onConflictDoNothing({ target: reservations.checkoutId }),
      db.update(checkouts).set({ paymentPlan: 'deposit', depositAmountKobo: attempt.amountKobo })
        .where(and(eq(checkouts.id, checkout.id), eq(checkouts.status, 'pending'))),
      ...(emailEntry ? [db.insert(paymentEmailOutbox).values(emailEntry.values).onConflictDoNothing({ target: paymentEmailOutbox.eventKey })] : []),
    ]))
  } catch (error) {
    const [reservation] = await withDatabaseRetry(() => db.select({ id: reservations.id }).from(reservations).where(eq(reservations.checkoutId, checkout.id)).limit(1))
    const [latestAttempt] = await withDatabaseRetry(() => db.select({ status: paymentAttempts.status }).from(paymentAttempts).where(eq(paymentAttempts.id, attemptId)).limit(1))
    if (!reservation || latestAttempt?.status !== 'paid') throw new Error('Deposit payment could not reserve all items. Contact the store before retrying.', { cause: error })
  }
  if (emailEntry) await dispatchEmailWithoutAffectingPayment(emailEntry.eventKey)
  revalidateCheckout()
}

async function settleBalanceAttempt(checkoutId: string, attemptId: string, paidAt: Date): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts).where(eq(checkouts.id, checkoutId)).limit(1))
  if (!checkout) throw new Error('Checkout not found.')
  if (checkout.balancePaidAt) return
  const [reservation] = await withDatabaseRetry(() => db.select().from(reservations).where(and(
    eq(reservations.checkoutId, checkout.id), eq(reservations.storeId, checkout.storeId), eq(reservations.status, 'confirmed')
  )).limit(1))
  if (!reservation?.expiresAt || paidAt > reservation.expiresAt) {
    await recordLateBalanceRefund(checkout.id, attemptId)
    return
  }
  const [attempt] = await withDatabaseRetry(() => db.select({ amountKobo: paymentAttempts.amountKobo, reference: paymentAttempts.reference })
    .from(paymentAttempts).where(eq(paymentAttempts.id, attemptId)).limit(1))
  if (!attempt) throw new Error('Balance payment attempt not found.')
  const emailEntry = await preparePaymentEmail({ checkout, type: 'pickup_ready', amountPaidKobo: attempt.amountKobo,
    paidAt, reference: attempt.reference, paymentAttemptId: attemptId, reservationDeadline: reservation.expiresAt })
  try {
    await withDatabaseRetry(() => db.batch([
      db.execute(sql`with claimed as (update ${paymentAttempts} set status = 'paid', paid_at = ${paidAt}
        where ${paymentAttempts.id} = ${attemptId} and ${paymentAttempts.status} = 'pending' returning ${paymentAttempts.id})
        select 1 / (select count(*)::int from claimed)`),
      db.execute(sql`with changed as (update ${checkouts} set status = 'paid', balance_paid_at = ${paidAt}, paid_at = ${paidAt}
        where ${checkouts.id} = ${checkout.id} and ${checkouts.storeId} = ${checkout.storeId} and ${checkouts.status} = 'pending'
          and exists (select 1 from ${reservations} where ${reservations.checkoutId} = ${checkout.id} and ${reservations.status} = 'confirmed' and ${reservations.expiresAt} >= ${paidAt})
        returning ${checkouts.id}) select 1 / (select count(*)::int from changed)`),
      db.update(orders).set({ status: 'paid', pickupStatus: pickupStatusForNewlyPaidOrder(), paidAt, updatedAt: paidAt })
        .where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, checkout.storeId), eq(orders.status, 'pending'))),
      ...(emailEntry ? [db.insert(paymentEmailOutbox).values(emailEntry.values).onConflictDoNothing({ target: paymentEmailOutbox.eventKey })] : []),
    ]))
  } catch (error) {
    const [latest] = await withDatabaseRetry(() => db.select({ balancePaidAt: checkouts.balancePaidAt }).from(checkouts).where(eq(checkouts.id, checkout.id)).limit(1))
    if (!latest?.balancePaidAt) throw new Error('Balance payment could not be finalized.', { cause: error })
  }
  if (emailEntry) await dispatchEmailWithoutAffectingPayment(emailEntry.eventKey)
  revalidateCheckout()
}

async function recordLateBalanceRefund(checkoutId: string, attemptId: string): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [attempt] = await withDatabaseRetry(() => db.select().from(paymentAttempts).where(eq(paymentAttempts.id, attemptId)).limit(1))
  if (!attempt) throw new Error('Late payment attempt not found.')
  const refundReference = `agmrf_${randomUUID().replaceAll('-', '')}`
  const result = await withDatabaseRetry(() => db.execute(sql`
    with paid as (update ${paymentAttempts} set status = 'paid', paid_at = now()
      where ${paymentAttempts.id} = ${attemptId} and ${paymentAttempts.status} = 'pending'
      returning ${paymentAttempts.storeId}, ${paymentAttempts.checkoutId}, ${paymentAttempts.reference}, ${paymentAttempts.amountKobo})
    insert into ${paymentRefunds} (store_id, checkout_id, source_reference, refund_reference, amount_kobo, reason)
    select paid.store_id, paid.checkout_id, paid.reference, ${refundReference}, paid.amount_kobo, 'Balance payment arrived after the reservation deadline.' from paid
    returning id
  `))
  if (result.rows[0] && typeof result.rows[0].id === 'string') await submitRefund(result.rows[0].id)
}

export async function expireDepositReservations(now = new Date()): Promise<{ expired: number; refundsSubmitted: number }> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const unresolved = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id, reference: paymentAttempts.reference,
    amountKobo: paymentAttempts.amountKobo }).from(paymentAttempts).innerJoin(reservations, and(
      eq(reservations.checkoutId, paymentAttempts.checkoutId), eq(reservations.storeId, paymentAttempts.storeId)))
    .where(and(eq(paymentAttempts.purpose, 'balance'), eq(paymentAttempts.status, 'pending'), eq(reservations.status, 'confirmed'), sql`${reservations.expiresAt} <= ${now}`)))
  for (const attempt of unresolved) {
    try {
      const payment = await verifyPaystackTransaction(attempt.reference)
      if (isSuccessfulPaystackPayment(payment, { reference: attempt.reference, amountKobo: attempt.amountKobo, currency: 'NGN' })) {
        await settlePaymentAttempt(attempt.reference, payment.paidAt ?? null)
      } else if (payment.status === 'failed' || payment.status === 'abandoned') {
        await withDatabaseRetry(() => db.update(paymentAttempts).set({ status: 'failed' })
          .where(and(eq(paymentAttempts.id, attempt.id), eq(paymentAttempts.status, 'pending'))))
      }
    } catch {
      // An unresolved Paystack attempt keeps its reservation out of expiry for this run.
    }
  }
  const due = await withDatabaseRetry(() => db.select({ id: reservations.id, checkoutId: reservations.checkoutId })
    .from(reservations).where(and(eq(reservations.status, 'confirmed'), sql`${reservations.expiresAt} <= ${now}`,
      sql`not exists (select 1 from ${paymentAttempts} where ${paymentAttempts.checkoutId} = ${reservations.checkoutId} and ${paymentAttempts.purpose} = 'balance' and ${paymentAttempts.status} = 'pending')`,
      sql`exists (select 1 from ${orders} where ${orders.checkoutId} = ${reservations.checkoutId} and ${orders.status} in ('pending','paid') and ${orders.pickupStatus} <> 'picked_up')`)).limit(100))
  let expired = 0
  for (const reservation of due) {
    const refundReference = `agmrf_${randomUUID().replaceAll('-', '')}`
    const result = await withDatabaseRetry(() => db.execute(sql`
      with claimed as (
        update ${reservations} set status = case when exists (select 1 from ${orders} where ${orders.checkoutId} = ${reservation.checkoutId} and ${orders.pickupStatus} = 'picked_up') then 'partially_expired'::reservation_status else 'expired'::reservation_status end
        where ${reservations.id} = ${reservation.id} and ${reservations.status} = 'confirmed' and ${reservations.expiresAt} <= ${now}
        returning ${reservations.id}, ${reservations.checkoutId}, ${reservations.storeId}
      ), checkout_expired as (
        update ${checkouts} set status = 'cancelled'
        from claimed where ${checkouts.id} = claimed.checkout_id and ${checkouts.storeId} = claimed.store_id
          and ${checkouts.status} = 'pending' and ${checkouts.balancePaidAt} is null
        returning ${checkouts.id}
      ), expired_lines as (
        update ${orders} set status = 'cancelled', pickup_status = 'expired', updated_at = ${now}
        from claimed where ${orders.checkoutId} = claimed.checkout_id and ${orders.storeId} = claimed.store_id
          and ${orders.status} in ('pending', 'paid') and ${orders.pickupStatus} <> 'picked_up'
        returning ${orders.id}, ${orders.storeId}, ${orders.sellerId}, ${orders.checkoutId}, ${orders.listingId}, ${orders.quantity}, ${orders.amountKobo}, ${orders.feeKobo}, ${orders.depositShareKobo}
      ), restored as (
        update ${listings} set available_quantity = ${listings.availableQuantity} + lines.quantity,
          quantity_text = (${listings.availableQuantity} + lines.quantity)::text || ' ' || ${listings.unit} || case when ${listings.availableQuantity} + lines.quantity = 1 then '' else 's' end || ' available'
        from (select listing_id, store_id, sum(quantity)::int as quantity from expired_lines group by listing_id, store_id) lines
        where ${listings.id} = lines.listing_id and ${listings.storeId} = lines.store_id returning ${listings.id}
      ), earned as (
        insert into ${farmerEarnings} (store_id, seller_id, order_id, checkout_id, gross_kobo, commission_kobo, net_kobo)
        select expired_lines.store_id, expired_lines.seller_id, expired_lines.id, expired_lines.checkout_id, expired_lines.deposit_share_kobo,
          (expired_lines.deposit_share_kobo * 10 + 50) / 100, expired_lines.deposit_share_kobo - ((expired_lines.deposit_share_kobo * 10 + 50) / 100)
        from expired_lines inner join ${checkouts} on ${checkouts.id} = expired_lines.checkout_id and ${checkouts.paymentPlan} = 'deposit'
        where expired_lines.deposit_share_kobo > 0 on conflict (order_id) do nothing returning store_id, seller_id, net_kobo
      ), wallet as (
        update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} + sums.net
        from (select store_id, seller_id, sum(net_kobo) as net from earned group by store_id, seller_id) sums
        where ${profiles.storeId} = sums.store_id and ${profiles.id} = sums.seller_id returning ${profiles.id}
      ), refund_source as (
        select ${paymentAttempts.reference} as reference from ${paymentAttempts} where ${paymentAttempts.checkoutId} = ${reservation.checkoutId}
          and ${paymentAttempts.purpose} = 'balance' and ${paymentAttempts.status} = 'paid' limit 1
      ), refunds as (
        insert into ${paymentRefunds} (store_id, checkout_id, source_reference, refund_reference, amount_kobo, status, reason)
        select claimed.store_id, claimed.checkout_id, refund_source.reference, ${refundReference}, sum(expired_lines.amount_kobo - expired_lines.deposit_share_kobo), 'pending', 'Uncollected items expired after the reservation deadline.'
        from claimed cross join refund_source cross join expired_lines
        where exists (select 1 from ${checkouts} where ${checkouts.id} = claimed.checkout_id and ${checkouts.balancePaidAt} is not null)
        group by claimed.store_id, claimed.checkout_id, refund_source.reference
        having sum(expired_lines.amount_kobo - expired_lines.deposit_share_kobo) > 0 returning ${paymentRefunds.id}
      ) select claimed.id from claimed
    `))
    if (result.rows.length) expired += 1
  }
  const pending = await withDatabaseRetry(() => db.select({ id: paymentRefunds.id }).from(paymentRefunds)
    .where(eq(paymentRefunds.status, 'pending')).limit(100))
  let refundsSubmitted = 0
  for (const refund of pending) if (await submitRefund(refund.id)) refundsSubmitted += 1
  revalidateCheckout()
  return { expired, refundsSubmitted }
}

async function submitRefund(refundId: string): Promise<boolean> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const secretKey = requirePaystackTestKey()
  const [refund] = await withDatabaseRetry(() => db.update(paymentRefunds).set({ status: 'processing', updatedAt: new Date() })
    .where(and(eq(paymentRefunds.id, refundId), eq(paymentRefunds.status, 'pending'))).returning())
  if (!refund) return false
  try {
    await initiatePaystackRefund({ secretKey, reference: refund.sourceReference,
      amountKobo: refund.amountKobo, reason: refund.reason })
    return true
  } catch (error) {
    if (error instanceof PaystackRejectedError) {
      await withDatabaseRetry(() => db.update(paymentRefunds).set({ status: 'failed', updatedAt: new Date() })
        .where(and(eq(paymentRefunds.id, refund.id), eq(paymentRefunds.status, 'processing'))))
    }
    return false
  }
}

function revalidateCheckout() {
  revalidatePath('/app')
  revalidatePath('/app/reservations')
  revalidatePath('/app/marketplace')
  revalidatePath('/app/staff/orders')
}

/** Atomically confirms payment, consumes inventory, and creates one reservation. */
export async function settleCheckout(checkoutId: string, paymentMode: CheckoutPaymentMode, buyerId?: string, paidAt = new Date(), attemptId?: string): Promise<void> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const [checkout] = await withDatabaseRetry(() => db.select().from(checkouts).where(
    and(eq(checkouts.id, checkoutId), eq(checkouts.paymentMode, paymentMode), ...(buyerId ? [eq(checkouts.buyerId, buyerId)] : []))
  ).limit(1))
  if (!checkout) throw new Error('Checkout not found.')

  if (checkout.status === 'paid') return
  if (checkout.status !== 'pending') throw new Error('This checkout can no longer be paid.')

  const lines = await withDatabaseRetry(() => db.select({ id: orders.id, listingId: orders.listingId, quantity: orders.quantity,
    sellerId: orders.sellerId, amountKobo: orders.amountKobo, feeKobo: orders.feeKobo })
    .from(orders).where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, checkout.storeId))))
  if (!lines.length) throw new Error('This checkout has no items.')

  const [paymentAttempt] = attemptId ? await withDatabaseRetry(() => db.select({ reference: paymentAttempts.reference })
    .from(paymentAttempts).where(and(eq(paymentAttempts.id, attemptId), eq(paymentAttempts.checkoutId, checkout.id),
      eq(paymentAttempts.storeId, checkout.storeId))).limit(1)) : []
  const reference = paymentAttempt?.reference ?? checkout.paystackReference ?? `legacy:${checkout.id}`
  const emailEntry = await preparePaymentEmail({ checkout, type: 'pickup_ready', amountPaidKobo: checkout.amountKobo + checkout.feeKobo,
    paidAt, reference, paymentAttemptId: attemptId ?? null, reservationDeadline: null })

  const claim = db.execute(sqlClaim(checkout.id, checkout.storeId, checkout.buyerId, paymentMode, paidAt))
  const stockUpdates = lines.map((line) => db.execute(sqlStock(line.listingId, checkout.storeId, line.quantity)))
  const sellerTotals = new Map<string, bigint>()
  for (const line of lines) sellerTotals.set(line.sellerId, (sellerTotals.get(line.sellerId) ?? BigInt(0)) + line.amountKobo - line.feeKobo)
  const walletUpdates = [...sellerTotals].map(([sellerId, amount]) => db.update(profiles)
    .set({ availablePayoutKobo: sql`${profiles.availablePayoutKobo} + ${amount}` })
    .where(and(eq(profiles.id, sellerId), eq(profiles.storeId, checkout.storeId))))

  try {
    await withDatabaseRetry(() => db.batch([
      claim,
      ...(attemptId ? [db.update(paymentAttempts).set({ status: 'paid', paidAt }).where(and(eq(paymentAttempts.id, attemptId), eq(paymentAttempts.status, 'pending')))] : []),
      ...stockUpdates,
      db.update(orders).set({ status: 'paid', pickupStatus: pickupStatusForNewlyPaidOrder(), paidAt, updatedAt: paidAt })
        .where(and(eq(orders.checkoutId, checkout.id), eq(orders.storeId, checkout.storeId), eq(orders.status, 'pending'))),
      db.insert(farmerEarnings).values(lines.map((line) => ({ storeId: checkout.storeId, sellerId: line.sellerId,
        orderId: line.id, checkoutId: checkout.id, grossKobo: line.amountKobo, commissionKobo: line.feeKobo,
        netKobo: line.amountKobo - line.feeKobo }))).onConflictDoNothing({ target: farmerEarnings.orderId }),
      ...walletUpdates,
      db.insert(reservations).values({ storeId: checkout.storeId, checkoutId: checkout.id, buyerId: checkout.buyerId, status: 'confirmed' })
        .onConflictDoNothing({ target: reservations.checkoutId }),
      ...(emailEntry ? [db.insert(paymentEmailOutbox).values(emailEntry.values).onConflictDoNothing({ target: paymentEmailOutbox.eventKey })] : []),
    ]))
  } catch (error) {
    const [latest] = await withDatabaseRetry(() => db.select({ status: checkouts.status }).from(checkouts)
      .where(and(eq(checkouts.id, checkout.id), eq(checkouts.storeId, checkout.storeId))).limit(1))
    const [reservation] = await withDatabaseRetry(() => db.select({ id: reservations.id }).from(reservations)
      .where(and(eq(reservations.checkoutId, checkout.id), eq(reservations.storeId, checkout.storeId))).limit(1))
    if (latest?.status !== 'paid' || !reservation) {
      throw new Error('Payment could not be finalized. Stock may have changed; contact the store before trying again.', { cause: error })
    }
  }

  if (emailEntry) await dispatchEmailWithoutAffectingPayment(emailEntry.eventKey)

  revalidatePath('/app')
  revalidatePath('/app/reservations')
  revalidatePath('/app/marketplace')
  revalidatePath('/app/staff/orders')
}

function sqlClaim(checkoutId: string, storeId: string, buyerId: string, paymentMode: CheckoutPaymentMode, paidAt: Date) {
  return sql`
    with claimed as (
      update ${checkouts}
      set status = 'paid', paid_at = ${paidAt}
      where ${checkouts.id} = ${checkoutId}
        and ${checkouts.storeId} = ${storeId}
        and ${checkouts.buyerId} = ${buyerId}
        and ${checkouts.paymentMode} = ${paymentMode}
        and ${checkouts.status} = 'pending'
      returning ${checkouts.id}
    )
    select 1 / (select count(*)::int from claimed)
  `
}

function sqlStock(listingId: string, storeId: string, quantity: number) {
  return sql`
    with updated as (
      update ${listings}
      set available_quantity = available_quantity - ${quantity},
          quantity_text = (available_quantity - ${quantity})::text || ' ' || unit || case when available_quantity - ${quantity} = 1 then '' else 's' end || ' available'
      where ${listings.id} = ${listingId}
        and ${listings.storeId} = ${storeId}
        and available_quantity >= ${quantity}
      returning ${listings.id}
    )
    select 1 / (select count(*)::int from updated)
  `
}

