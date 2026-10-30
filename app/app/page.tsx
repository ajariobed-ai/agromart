import Link from 'next/link'
import { redirect } from 'next/navigation'
import SetupNotice from '@/components/app/SetupNotice'
import { requireProfile } from '@/lib/auth/session'
import { isNeonAuthConfigured } from '@/src/server/auth'
import { getMyListingCounts, listMyListings, listMyPickupOrders, listMyPurchasedPickupOrders } from '@/src/server/dashboard'
import { removeListing } from '@/src/server/actions'
import { formatKobo } from '@/lib/format'
import PickupList from '@/components/app/PickupList'
import BuyerPickupList from '@/components/app/BuyerPickupList'
import DepositReservations from '@/components/app/DepositReservations'
import PlantingTips from '@/components/app/PlantingTips'
import { listMyDepositReservations } from '@/src/server/actions'
import { getNigeriaMonth } from '@/lib/planting-tips'
import { cookies } from 'next/headers'
import { shouldShowPlantingTips, PLANTING_TIPS_DISMISSED_COOKIE, PLANTING_TIPS_LOGIN_COOKIE } from '@/lib/planting-tips-session'

export default async function DashboardPage() {
  if (!isNeonAuthConfigured() || !process.env.DATABASE_URL) return <SetupNotice compact />

  const { profile } = await requireProfile('/app')
  if (profile.role === 'staff' || profile.role === 'owner') {
    redirect('/app/staff')
  }
  const cookieStore = await cookies()
  const showPlantingTips = shouldShowPlantingTips(
    cookieStore.get(PLANTING_TIPS_LOGIN_COOKIE)?.value ?? null,
    cookieStore.get(PLANTING_TIPS_DISMISSED_COOKIE)?.value ?? null,
  )
  const [myListings, listingCounts, pickupOrders, purchasedPickupOrders, depositReservations] = await Promise.all([
    listMyListings(),
    getMyListingCounts(),
    listMyPickupOrders(),
    listMyPurchasedPickupOrders(),
    listMyDepositReservations(),
  ])

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 border-b border-gray-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-700">Farmer workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Good day, {profile.full_name.split(' ')[0]}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
            Keep your produce availability current for buyers in the marketplace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {profile.role === 'farmer' && (
            <Link href="/app/sell-produce" className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800">
              + Add produce
            </Link>
          )}
          <Link href="/app/marketplace" className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50">
            Browse produce
          </Link>
        </div>
      </section>

      <section aria-label="Listing summary" className="grid grid-cols-3 divide-x divide-gray-200 rounded-2xl border border-gray-200 bg-white">
        {[
          { label: 'All listings', value: listingCounts.total },
          { label: 'Active', value: listingCounts.active },
          { label: 'Sold', value: listingCounts.sold },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-4 sm:px-6">
            <p className="text-xs font-medium text-gray-500 sm:text-sm">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-950 sm:text-3xl">{stat.value}</p>
          </div>
        ))}
      </section>

      {profile.role === 'farmer' && <PlantingTips state={profile.state ?? ''} month={getNigeriaMonth()} show={showPlantingTips} />}

      {profile.role === 'farmer' && <>
        <DepositReservations items={depositReservations} />
        <BuyerPickupList items={purchasedPickupOrders.items} itemCount={purchasedPickupOrders.itemCount} />
        <PickupList items={pickupOrders.items} itemCount={pickupOrders.itemCount} />
      </>}

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Your recent produce</h2>
            <p className="mt-1 text-sm text-gray-600">Your latest produce and availability.</p>
          </div>
          {profile.role === 'farmer' && <Link href="/app/sell-produce" className="text-sm font-semibold text-brand-700 hover:underline">Add produce</Link>}
        </div>
        {myListings.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <h3 className="font-bold text-gray-900">No produce listed yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Add a crop with its quantity and price to make it visible to marketplace buyers.
            </p>
            {profile.role === 'farmer' && (
              <Link href="/app/sell-produce" className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">
                List your produce
              </Link>
            )}
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {myListings.map((listing) => (
              <li key={listing.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h3 className="font-semibold text-gray-950">{listing.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{listing.quantityText} <span aria-hidden="true">·</span> {listing.state}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold tabular-nums text-gray-900">{formatKobo(listing.priceKobo)}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${listing.status === 'active' && listing.availableQuantity > 0 ? 'bg-brand-50 text-brand-800' : 'bg-gray-100 text-gray-700'}`}>
                    {listing.status === 'active' && listing.availableQuantity === 0 ? 'Out of stock' : listing.status}
                  </span>
                  {listing.status !== 'removed' && (
                    <form action={removeListing.bind(null, listing.id)}>
                      <button className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700">Remove</button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

    </div>
  )
}
