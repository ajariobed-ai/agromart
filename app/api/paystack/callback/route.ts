import { and, eq } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db, withDatabaseRetry } from '@/src/db'
import { checkouts, paymentAttempts } from '@/src/db/schema'
import { isSuccessfulPaystackPayment, requirePaystackTestKey, verifyPaystackTransaction } from '@/src/server/paystack'
import { settleCheckout, settlePaymentAttempt } from '@/src/server/checkout-settlement'

function returnToCheckout(request: Request, checkoutId: string, payment: string) {
  const url = new URL('/app/reservations', request.url)
  url.searchParams.set('checkout', checkoutId)
  url.searchParams.set('payment', payment)
  return NextResponse.redirect(url)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const reference = url.searchParams.get('reference') ?? url.searchParams.get('trxref') ?? ''
  if (!reference) return NextResponse.redirect(new URL('/app/reservations?payment=missing-reference', request.url))

  const [attempt] = await withDatabaseRetry(() => db.select({ id: paymentAttempts.id, checkoutId: paymentAttempts.checkoutId,
    reference: paymentAttempts.reference, amountKobo: paymentAttempts.amountKobo, status: paymentAttempts.status })
    .from(paymentAttempts).where(eq(paymentAttempts.reference, reference)).limit(1))
  if (attempt) {
    const [checkout] = await withDatabaseRetry(() => db.select({ id: checkouts.id, paymentMode: checkouts.paymentMode })
      .from(checkouts).where(eq(checkouts.id, attempt.checkoutId)).limit(1))
    if (!checkout || checkout.paymentMode !== 'paystack_test') return NextResponse.redirect(new URL('/app/reservations?payment=unknown-reference', request.url))
    let secret: string
    try { secret = requirePaystackTestKey() }
    catch { return returnToCheckout(request, checkout.id, 'configuration-error') }
    try {
      const payment = await verifyPaystackTransaction(reference, secret)
      if (payment.status === 'failed' || payment.status === 'abandoned') {
        await withDatabaseRetry(() => db.update(paymentAttempts).set({ status: 'failed' })
          .where(and(eq(paymentAttempts.id, attempt.id), eq(paymentAttempts.status, 'pending'))))
        return returnToCheckout(request, checkout.id, 'failed')
      }
      if (!isSuccessfulPaystackPayment(payment, { reference, amountKobo: attempt.amountKobo, currency: 'NGN' })) {
        return returnToCheckout(request, checkout.id, payment.status === 'success' ? 'verification-error' : 'processing')
      }
      await settlePaymentAttempt(reference, payment.paidAt ?? null)
      return returnToCheckout(request, checkout.id, 'success')
    } catch {
      return returnToCheckout(request, checkout.id, 'verification-error')
    }
  }

  const [checkout] = await withDatabaseRetry(() => db.select({
    id: checkouts.id, amountKobo: checkouts.amountKobo, feeKobo: checkouts.feeKobo,
    paymentMode: checkouts.paymentMode, paystackReference: checkouts.paystackReference,
  }).from(checkouts).where(eq(checkouts.paystackReference, reference)).limit(1))
  if (!checkout || checkout.paymentMode !== 'paystack_test' || checkout.paystackReference !== reference) {
    return NextResponse.redirect(new URL('/app/reservations?payment=unknown-reference', request.url))
  }

  let secret: string
  try { secret = requirePaystackTestKey() }
  catch { return returnToCheckout(request, checkout.id, 'configuration-error') }

  try {
    const payment = await verifyPaystackTransaction(reference, secret)
    const matches = isSuccessfulPaystackPayment(payment, {
      reference, amountKobo: checkout.amountKobo + checkout.feeKobo, currency: 'NGN',
    })
    if (!matches) {
      if (payment.status === 'failed' || payment.status === 'abandoned') {
        const { db } = await import('@/src/db')
        await withDatabaseRetry(() => db.update(checkouts).set({ paystackReference: `AGM-${randomUUID()}` })
          .where(and(eq(checkouts.id, checkout.id), eq(checkouts.status, 'pending'), eq(checkouts.paystackReference, reference))))
        return returnToCheckout(request, checkout.id, 'failed')
      }
      return returnToCheckout(request, checkout.id, payment.status === 'success' ? 'verification-error' : 'processing')
    }
    await settleCheckout(checkout.id, 'paystack_test')
    return returnToCheckout(request, checkout.id, 'success')
  } catch {
    return returnToCheckout(request, checkout.id, 'verification-error')
  }
}
