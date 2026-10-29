import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import StoreSetupNotice from '@/components/staff/StoreSetupNotice'
import RetryButton from '@/components/catalogue/RetryButton'
import { requireProfile } from '@/lib/auth/session'
import { LOW_STOCK_THRESHOLD } from '@/lib/format'
import { getStaffProducts, getStaffStore } from '@/lib/staff'

export const metadata: Metadata = {
  title: 'Staff dashboard — Argomart',
}

export default async function StaffDashboardPage() {
  const { profile } = await requireProfile('/app/staff')

  if (profile.role !== 'staff') {
    redirect('/app?error=staff-only')
  }

  if (!profile.store_id) {
    return <StoreSetupNotice />
  }

  const store = await getStaffStore(profile.store_id)

  if (!store) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-bold text-red-900">We could not load your store</h1>
        <p className="mt-1 text-sm leading-relaxed text-red-800">
          Your profile is linked to a store, but its details did not load. This can happen
          if the connection dropped.
        </p>
        <div className="mt-4">
          <RetryButton label="Reload store" />
        </div>
      </div>
    )
  }

  const result = await getStaffProducts(store.id)
  const products = result.ok ? result.products : []
  const activeProducts = products.filter((product) => product.is_active)
  const lowStock = activeProducts.filter(
    (product) =>
      product.quantity_available > 0 &&
      product.quantity_available <= LOW_STOCK_THRESHOLD
  )
  const outOfStock = activeProducts.filter((product) => product.quantity_available <= 0)
  const hiddenProducts = products.filter((product) => !product.is_active)

  const stats = [
    { label: 'Active products', value: activeProducts.length },
    { label: 'Low stock', value: lowStock.length },
    { label: 'Out of stock', value: outOfStock.length },
    { label: 'Hidden products', value: hiddenProducts.length },
  ]

  return (
    <div>
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Staff dashboard
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          {store.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
          You can manage products for this store only. Another store&apos;s inventory is
          blocked by the database, not just hidden in this interface.
        </p>

        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <div className="flex gap-2">
            <dt className="font-semibold text-gray-500">State</dt>
            <dd className="text-gray-900">{store.state ?? 'Not set'}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold text-gray-500">Store status</dt>
            <dd className="text-gray-900">{store.is_active ? 'Active' : 'Inactive'}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/app/staff/products"
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            Manage products
          </Link>
          <Link
            href="/app/staff/stock"
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            View stock levels
          </Link>
        </div>
      </div>

      {!result.ok ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-base font-bold text-red-900">Stock could not be counted</h2>
          <p className="mt-1 text-sm leading-relaxed text-red-800">
            Products did not load, so the figures below are incomplete.
          </p>
          <div className="mt-4">
            <RetryButton />
          </div>
        </div>
      ) : (
        <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {stat.label}
              </dt>
              <dd className="mt-1 text-3xl font-extrabold text-gray-900">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {lowStock.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-base font-bold text-amber-900">
            {lowStock.length === 1
              ? '1 product is running low'
              : `${lowStock.length} products are running low`}
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-900">
            {lowStock.slice(0, 5).map((product) => (
              <li key={product.id}>
                {product.name} — {product.quantity_available} {product.unit} left
              </li>
            ))}
          </ul>
          <Link
            href="/app/staff/stock"
            className="mt-3 inline-flex text-sm font-semibold text-amber-900 underline underline-offset-2"
          >
            Review stock levels
          </Link>
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        Store details and staff assignments can only be changed by an Argomart
        administrator. If this is the wrong store, contact support instead of editing your
        profile.
      </p>
    </div>
  )
}
