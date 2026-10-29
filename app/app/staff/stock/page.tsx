import type { Metadata } from 'next'
import Link from 'next/link'
import RetryButton from '@/components/catalogue/RetryButton'
import StockBadge from '@/components/staff/StockBadge'
import { requireStaff } from '@/lib/auth/session'
import { formatDate, formatNaira, getStockStatus } from '@/lib/format'
import { getStaffProducts, getStaffStore } from '@/lib/staff'

export const metadata: Metadata = {
  title: 'Stock levels — Argomart',
}

export default async function StaffStockPage() {
  const { storeId } = await requireStaff('/app/staff/stock')

  const [store, result] = await Promise.all([
    getStaffStore(storeId),
    getStaffProducts(storeId),
  ])

  const products = result.ok ? result.products : []
  const active = products.filter((product) => product.is_active)
  const low = active.filter((product) => getStockStatus(product) === 'low')
  const soldOut = active.filter((product) => getStockStatus(product) === 'sold-out')

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Staff tools
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Stock levels
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
            {store ? `${store.name}. ` : ''}
            A read-only view of every product in your store, including hidden products.
          </p>
        </div>
        <Link
          href="/app/staff/products"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Manage products
        </Link>
      </div>

      {!result.ok ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-base font-bold text-red-900">Stock could not be loaded</h2>
          <p className="mt-1 text-sm leading-relaxed text-red-800">
            The inventory did not load. Retry to fetch the latest quantities.
          </p>
          <div className="mt-4">
            <RetryButton />
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h2 className="text-base font-bold text-gray-900">Nothing in stock yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
            Add products before checking stock levels.
          </p>
          <Link
            href="/app/staff/products"
            className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Add your first product
          </Link>
        </div>
      ) : (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Active products', value: active.length },
              { label: 'Low stock', value: low.length },
              { label: 'Sold out', value: soldOut.length },
              { label: 'Hidden', value: products.length - active.length },
            ].map((stat) => (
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

          <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <caption className="sr-only">
                Products in your store with price, quantity and stock status
              </caption>
              <thead className="bg-gray-50">
                <tr>
                  {[
                    'Product',
                    'Category',
                    'Price',
                    'Quantity',
                    'Status',
                    'Updated',
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="align-top">
                    <td className="px-4 py-3">
                      <span className="font-semibold text-gray-900">{product.name}</span>
                      <span className="block text-xs text-gray-500">per {product.unit}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                      {product.category ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-900">
                      {formatNaira(Number(product.price))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900">
                      {product.quantity_available}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StockBadge product={product} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                      {formatDate(product.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {(low.length > 0 || soldOut.length > 0) && (
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              {low.length > 0 && `${low.length} low-stock `}
              {low.length > 0 && soldOut.length > 0 && 'and '}
              {soldOut.length > 0 && `${soldOut.length} sold-out `}
              {low.length + soldOut.length === 1 ? 'product needs' : 'products need'}{' '}
              attention. Update quantities from{' '}
              <Link
                href="/app/staff/products"
                className="font-semibold text-brand-700 underline underline-offset-2"
              >
                Manage products
              </Link>
              .
            </p>
          )}
        </>
      )}
    </div>
  )
}
