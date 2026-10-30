import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireProfile } from '@/lib/auth/session'
import { listStoreListings } from '@/src/server/dashboard'
import { removeListing, setMarketplaceListingStock } from '@/src/server/actions'

export const metadata: Metadata = { title: 'Store dashboard — Argomart' }

export default async function StaffDashboardPage() {
  const { profile } = await requireProfile('/app/staff')
  if (profile.role !== 'staff' && profile.role !== 'owner') redirect('/app')
  const listings = await listStoreListings()
  const available = listings.filter((listing) => listing.status === 'active' && listing.availableQuantity > 0).length
  const outOfStock = listings.filter((listing) => listing.status === 'active' && listing.availableQuantity === 0).length
  const sold = listings.filter((listing) => listing.status === 'sold').length

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 border-b border-gray-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
        <p className="text-sm font-semibold text-brand-700">Store operations</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">Marketplace dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
          Review produce from farmers in your store, mark sold-out listings, and remove listings that should no longer appear.
        </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/catalogue" className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50">Browse marketplace</Link>
          <Link href="/app/staff/orders" className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800">Review orders</Link>
        </div>
      </section>

      <section aria-label="Store listing summary" className="grid grid-cols-2 divide-x divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white sm:grid-cols-4 sm:divide-y-0">
        {[['All listings', listings.length], ['Available', available], ['Out of stock', outOfStock], ['Sold', sold]].map(([label, value]) => (
          <div key={label} className="px-4 py-4 sm:px-6">
            <p className="text-xs font-medium text-gray-500 sm:text-sm">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-950 sm:text-3xl">{value}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-bold text-gray-900">Farmer produce listings</h2>
        {listings.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <h3 className="font-bold text-gray-900">No listings yet</h3>
            <p className="mt-2 text-sm text-gray-600">New farmer listings for your store will appear here.</p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {listings.map((listing) => (
              <li key={listing.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h3 className="font-semibold text-gray-950">{listing.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{listing.quantityText} · {listing.state}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${listing.status === 'active' && listing.availableQuantity > 0 ? 'bg-brand-50 text-brand-800' : 'bg-gray-100 text-gray-700'}`}>{listing.status === 'active' && listing.availableQuantity === 0 ? 'Out of stock' : listing.status}</span>
                  {listing.status === 'active' && (
                    <form action={setMarketplaceListingStock}>
                      <input type="hidden" name="listingId" value={listing.id}/>
                      <input type="hidden" name="quantity" value={listing.availableQuantity === 0 ? 1 : 0}/>
                      <button type="submit" className="min-h-11 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-brand-400 hover:text-brand-800">
                        {listing.availableQuantity === 0 ? 'Restore 1 in stock' : 'Mark out of stock'}
                      </button>
                    </form>
                  )}
                  {listing.status !== 'removed' && (
                    <form action={removeListing.bind(null, listing.id)}>
                      <button className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700">Remove listing</button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-gray-500">Showing up to 100 newest records from this store. Listing access is scoped by the signed-in profile’s store.</p>
      </section>
    </div>
  )
}
