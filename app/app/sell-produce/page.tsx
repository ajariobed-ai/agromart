import type { Metadata } from 'next'
import Link from 'next/link'
import { requireProfile } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'Sell produce — Argomart',
}

export default async function SellProducePage() {
  await requireProfile('/app/sell-produce')

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
        Later step
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
        Selling produce is not built yet
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">
        Farmer produce listings, buyer checkout and seller payouts belong to a later step.
        This build only covers accounts, roles and agricultural store stock, so there is no
        form to submit and no listing will be created.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900">For now</h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Use the catalogue to see what partner stores have in stock. If you want to sell
          through Argomart, keep your profile current — an announcement will explain the
          process when it exists.
        </p>
        <Link
          href="/app/catalogue"
          className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Browse store stock
        </Link>
      </div>
    </div>
  )
}
