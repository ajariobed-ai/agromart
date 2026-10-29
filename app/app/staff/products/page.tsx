import type { Metadata } from 'next'
import Link from 'next/link'
import ProductManager from '@/components/staff/ProductManager'
import RetryButton from '@/components/catalogue/RetryButton'
import { requireStaff } from '@/lib/auth/session'
import { collectCategories, getStaffProducts, getStaffStore } from '@/lib/staff'

export const metadata: Metadata = {
  title: 'Manage products — Argomart',
}

export default async function StaffProductsPage() {
  const { storeId } = await requireStaff('/app/staff/products')

  const [store, result] = await Promise.all([
    getStaffStore(storeId),
    getStaffProducts(storeId),
  ])

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Staff tools
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Manage products
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
            {store ? `Products for ${store.name}. ` : ''}
            Add stock, correct details, update quantities, or hide a product. Hiding is
            preferred over deleting: nothing is removed from the database.
          </p>
        </div>
        <Link
          href="/app/staff/stock"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
        >
          View stock levels
        </Link>
      </div>

      {!result.ok ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-base font-bold text-red-900">Products could not be loaded</h2>
          <p className="mt-1 text-sm leading-relaxed text-red-800">
            The store inventory did not load. You can retry without losing your place.
          </p>
          <div className="mt-4">
            <RetryButton />
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <ProductManager
            products={result.products}
            categories={collectCategories(result.products)}
          />
        </div>
      )}

      <p className="mt-8 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs leading-relaxed text-gray-500">
        Store assignment is controlled by an administrator. If you can see the wrong
        store&apos;s products, stop and contact support — the database should block it.
      </p>
    </div>
  )
}
