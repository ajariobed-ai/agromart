import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db, withDatabaseRetry } from '@/src/db'
import { checkouts, orders, payoutRequests, profiles, paymentAttempts, paymentRefunds } from '@/src/db/schema'
import { isSuccessfulPaystackPayment, requirePaystackTestKey, verifyPaystackTransaction } from '@/src/server/paystack'
import { hasValidPaystackSignature, parsePaystackChargeSuccess, parsePaystackRefundUpdate, parsePaystackTransferUpdate } from '@/src/server/paystack-webhook'
import { sql } from 'drizzle-orm'
import { settleCheckout, settlePaymentAttempt } from '@/src/server/checkout-settlement'

export async function POST(request: Request) {
  let secret: string
  try { secret = requirePaystackTestKey() }
  catch { return NextResponse.json({ error: 'Paystack Test Mode is not configured.' }, { status: 503 }) }

  const signature = request.headers.get('x-paystack-signature') ?? ''
  const rawBody = await request.text()
  if (!hasValidPaystackSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 })
  }

  let payload: unknown
  try { payload = JSON.parse(rawBody) as unknown }
  catch { return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 }) }
  const transfer = parsePaystackTransferUpdate(payload)
  if (transfer) {
    if (transfer.status === 'success') {
      await withDatabaseRetry(() => db.update(payoutRequests).set({ status: 'paid', paystackTransferCode: transfer.transferCode,
        paidAt: new Date(), updatedAt: new Date() }).where(and(eq(payoutRequests.transferReference, transfer.reference), eq(payoutRequests.status, 'processing'))))
    } else {
      await withDatabaseRetry(() => db.execute(sql`
        with failed as (
          update ${payoutRequests} set status = 'failed', paystack_transfer_code = ${transfer.transferCode},
            failure_reason = 'Paystack reported that the transfer failed.', updated_at = now()
          where ${payoutRequests.transferReference} = ${transfer.reference} and ${payoutRequests.status} in ('processing', 'paid')
          returning seller_id, store_id, amount_kobo
        )
        update ${profiles} set available_payout_kobo = ${profiles.availablePayoutKobo} + failed.amount_kobo
        from failed where ${profiles.id} = failed.seller_id and ${profiles.storeId} = failed.store_id
      `))
    }
    return NextResponse.json({ received: true })
  }
  const refund = parsePaystackRefundUpdate(payload)
  if (refund) {
    await withDatabaseRetry(() => db.update(paymentRefunds).set({ status: refund.status, updatedAt: new Date() })
      .where(and(eq(paymentRefunds.sourceReference, refund.sourceReference), eq(paymentRefunds.amountKobo, refund.amountKobo))))
    return NextResponse.json({ received: true })
  }
  const event = parsePaystackChargeSuccess(payload)
  if (!event) return NextResponse.json({ received: true })
  if (event.currency !== 'NGN') return NextResponse.json({ received: true })

  const [attempt] = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id, checkoutId: paymentAttempts.checkoutId,
    amountKobo: paymentAttempts.amountKobo, status: paymentAttempts.status }).from(paymentAttempts)
    .where(eq(paymentAttempts.reference, event.reference)).limit(1))
  if (attempt) {
    if (event.amountKobo !== attempt.amountKobo) return NextResponse.json({ received: true })
    const payment = await verifyPaystackTransaction(event.reference, secret)
    if (!isSuccessfulPaystackPayment(payment, { reference: event.reference, amountKobo: attempt.amountKobo, currency: 'NGN' })) {
      return NextResponse.json({ received: true })
    }
    await settlePaymentAttempt(event.reference, payment.paidAt ?? null)
    return NextResponse.json({ received: true })
  }

  const [checkout] = await withDatabaseRetry(() => db.select({
    id: checkouts.id, storeId: checkouts.storeId, buyerId: checkouts.buyerId,
    amountKobo: checkouts.amountKobo, feeKobo: checkouts.feeKobo,
    paymentMode: checkouts.paymentMode, paystackReference: checkouts.paystackReference,
  }).from(checkouts).where(eq(checkouts.paystackReference, event.reference)).limit(1))

  if (checkout) {
    if (checkout.paymentMode !== 'paystack_test' || checkout.paystackReference !== event.reference) {
      return NextResponse.json({ received: true })
    }
    const payment = await verifyPaystackTransaction(event.reference, secret)
    if (!isSuccessfulPaystackPayment(payment, {
      reference: event.reference, amountKobo: checkout.amountKobo + checkout.feeKobo, currency: 'NGN',
    }) || event.amountKobo !== checkout.amountKobo + checkout.feeKobo) {
      return NextResponse.json({ received: true })
    }
    await settleCheckout(checkout.id, 'paystack_test')
    return NextResponse.json({ received: true })
  }

  // Preserve the older single-order webhook path for pre-checkout records.
  const [legacyOrder] = await withDatabaseRetry(() => db.select({ id: orders.id, storeId: orders.storeId, amountKobo: orders.amountKobo })
    .from(orders).where(eq(orders.paystackReference, event.reference)).limit(1))
  if (!legacyOrder || legacyOrder.amountKobo !== event.amountKobo) return NextResponse.json({ received: true })
  const payment = await verifyPaystackTransaction(event.reference, secret)
  if (!isSuccessfulPaystackPayment(payment, { reference: event.reference, amountKobo: legacyOrder.amountKobo, currency: 'NGN' })) {
    return NextResponse.json({ received: true })
  }
  await withDatabaseRetry(() => db.update(orders).set({ status: 'paid', pickupStatus: 'awaiting_pickup', paidAt: new Date(), updatedAt: new Date() })
    .where(and(eq(orders.id, legacyOrder.id), eq(orders.storeId, legacyOrder.storeId), eq(orders.status, 'pending'))))
  return NextResponse.json({ received: true })
}
