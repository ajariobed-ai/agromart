import type { Metadata } from 'next'
import Link from 'next/link'
import CreateListingForm from '@/components/app/CreateListingForm'
import { requireProfile } from '@/lib/auth/session'

export const metadata: Metadata = { title: 'Sell produce — Argomart' }

export default async function SellProducePage() {
  const { profile } = await requireProfile('/app/sell-produce')

  if (profile.role !== 'farmer') {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-gray-900">Farmer listings</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Produce listings can only be created by farmer accounts. Your current role is {profile.role}.
        </p>
        <Link href="/app" className="mt-5 inline-flex font-semibold text-brand-700 hover:underline">Back to dashboard</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Farmer marketplace</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">List produce for buyers</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
          Add what you have, the available quantity and your price. Your listing is scoped to your Argomart store and tied to your account.
        </p>
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">Argomart keeps a 10% commission from each completed sale. Buyers pay your listed price; the commission is deducted from your sale proceeds before payout.</p>
          <CreateListingForm language={profile.language} />
        </div>
      </section>
      <aside className="h-fit rounded-2xl border border-brand-100 bg-brand-50 p-5">
        <h2 className="font-bold text-gray-900">Before you publish</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
          <li>Use a clear name and a quantity with its unit.</li>
          <li>Enter the full price in naira; the marketplace stores it in kobo.</li>
          <li>Photos are public to anyone with the image link.</li>
          <li>Orders and Paystack payments are separate from publishing a listing.</li>
        </ul>
      </aside>
    </div>
  )
}
