import { NextResponse } from 'next/server'
import { expireDepositReservations } from '@/src/server/checkout-settlement'
import { processPaymentEmailOutbox } from '@/src/server/resend'

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return NextResponse.json({ error: 'Reservation expiry is not configured.' }, { status: 503 })
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  try {
    const [reservations, emails] = await Promise.all([expireDepositReservations(), processPaymentEmailOutbox()])
    return NextResponse.json({ ...reservations, emails })
  } catch {
    return NextResponse.json({ error: 'Could not process reservation expiry.' }, { status: 500 })
  }
}
