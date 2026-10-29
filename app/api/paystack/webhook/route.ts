import { createHmac, timingSafeEqual } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db, withDatabaseRetry } from '@/src/db'
import { orders } from '@/src/db/schema'

type PaystackEvent = {
  event?: string
  data?: {
    reference?: unknown
    amount?: unknown
    currency?: unknown
  }
}

function hasValidSignature(rawBody: string, signature: string, secret: string): boolean {
  const expected = createHmac('sha512', secret).update(rawBody).digest()
  let supplied: Buffer
  try {
    supplied = Buffer.from(signature, 'hex')
  } catch {
    return false
  }
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

/** Paystack is a trusted server callback; no browser request can set order status. */
export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY
  const signature = request.headers.get('x-paystack-signature')
  if (!secret || !signature) {
    return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 503 })
  }

  const rawBody = await request.text()
  if (!hasValidSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 })
  }

  let event: PaystackEvent
  try {
    event = JSON.parse(rawBody) as PaystackEvent
  } catch {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 })
  }

  if (event.event !== 'charge.success') return NextResponse.json({ received: true })

  const reference = typeof event.data?.reference === 'string' ? event.data.reference : ''
  const amountValue = event.data?.amount
  const amountText =
    typeof amountValue === 'number' && Number.isSafeInteger(amountValue)
      ? String(amountValue)
      : typeof amountValue === 'string' && /^\d+$/.test(amountValue)
        ? amountValue
        : ''
  if (!reference || !amountText || event.data?.currency !== 'NGN') {
    return NextResponse.json({ received: true })
  }

  const [order] = await withDatabaseRetry(() =>
    db
      .select({ id: orders.id, storeId: orders.storeId, amountKobo: orders.amountKobo })
      .from(orders)
      .where(eq(orders.paystackReference, reference))
      .limit(1)
  )
  if (!order || order.amountKobo !== BigInt(amountText)) {
    return NextResponse.json({ received: true })
  }

  await withDatabaseRetry(() =>
    db
      .update(orders)
      .set({ status: 'paid', paidAt: new Date() })
      .where(
        and(
          eq(orders.id, order.id),
          eq(orders.storeId, order.storeId),
          eq(orders.status, 'pending')
        )
      )
  )

  return NextResponse.json({ received: true })
}
