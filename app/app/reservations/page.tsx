import type { Metadata } from 'next'
import Link from 'next/link'
import { requireProfile } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'My reservations — Argomart',
}

export default async function ReservationsPage() {
  await requireProfile('/app/reservations')

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
        Later step
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
        Reservations are not available yet
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">
        In a later step you will be able to hold stock for pickup and pay a deposit that is
        deducted from the item price on collection. None of that exists in this build, so
        there are no reservations to show and no payment can be made.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900">What you can do today</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-600">
          <li>Browse live stock and prices from partner stores.</li>
          <li>Keep your profile and phone number up to date.</li>
          <li>Ask store staff about availability when you visit.</li>
        </ul>
        <Link
          href="/app/catalogue"
          className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Browse stock
        </Link>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        The reservation window, deposit percentage and refund rules are still undecided.
        Nothing on this page creates a hold or a payment.
      </p>
    </div>
  )
}
