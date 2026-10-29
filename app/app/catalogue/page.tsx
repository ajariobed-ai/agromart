import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import CatalogueFilters from '@/components/catalogue/CatalogueFilters'
import CatalogueSkeleton from '@/components/catalogue/CatalogueSkeleton'
import LiveStock from '@/components/catalogue/LiveStock'
import ProductCard from '@/components/catalogue/ProductCard'
import RetryButton from '@/components/catalogue/RetryButton'
import { requireProfile } from '@/lib/auth/session'
import {
  getCatalogueCategories,
  getCatalogueProducts,
  type CatalogueFilters as CatalogueQuery,
} from '@/lib/catalogue'
import { sanitiseSearch } from '@/lib/search'

export const metadata: Metadata = {
  title: 'Browse store stock — Argomart',
}

type CataloguePageProps = {
  searchParams: Promise<{ q?: string | string[]; category?: string | string[] }>
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}

export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  await requireProfile('/app/catalogue')

  const params = await searchParams
  const filters: CatalogueQuery = {
    q: sanitiseSearch(firstValue(params.q)),
    category: firstValue(params.category).trim().slice(0, 60),
  }
  const hasFilters = Boolean(filters.q || filters.category)

  const categories = await getCatalogueCategories()

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Store stock
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Browse what&apos;s available
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
            Prices and quantities come straight from partner stores. If something is low
            or sold out, check again later — staff update stock as deliveries arrive.
          </p>
        </div>
        <div className="sm:pb-1">
          <LiveStock />
        </div>
      </div>

      <div className="mt-6">
        <CatalogueFilters
          initialQuery={filters.q}
          initialCategory={filters.category}
          categories={categories}
          hasFilters={hasFilters}
        />
      </div>

      <Suspense
        key={`${filters.q}|${filters.category}`}
        fallback={<CatalogueSkeleton />}
      >
        <CatalogueResults filters={filters} hasFilters={hasFilters} />
      </Suspense>

      <p className="mt-8 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs leading-relaxed text-gray-500">
        Reservations and deposits are not part of this step. Browsing a product does not
        hold stock or create a payment.
      </p>
    </div>
  )
}

async function CatalogueResults({
  filters,
  hasFilters,
}: {
  filters: CatalogueQuery
  hasFilters: boolean
}) {
  const result = await getCatalogueProducts(filters)

  if (!result.ok) {
    return (
      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-base font-bold text-red-900">We could not load the stock</h2>
        <p className="mt-1 text-sm leading-relaxed text-red-800">
          The connection to the store may have dropped. Your account is still signed in.
        </p>
        <div className="mt-4">
          <RetryButton />
        </div>
      </div>
    )
  }

  if (result.products.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-base font-bold text-gray-900">
          {hasFilters ? 'No products match that search' : 'No stock listed yet'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
          {hasFilters
            ? 'Try a shorter search term or choose a different category. Only active products from active stores are shown.'
            : 'Store staff have not added any active products yet. Check back after the next delivery is recorded.'}
        </p>
        {hasFilters && (
          <Link
            href="/app/catalogue"
            className="mt-5 inline-flex rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Clear search and filters
          </Link>
        )}
      </div>
    )
  }

  const count = result.products.length
  const summary = hasFilters
    ? `${count} ${count === 1 ? 'product' : 'products'} found`
    : `${count} ${count === 1 ? 'product' : 'products'} in stock`

  return (
    <div className="mt-6">
      <p className="text-sm font-semibold text-gray-700" aria-live="polite">
        {summary}
        {count === 120 && ' (showing the first 120 — narrow your search)'}
      </p>

      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {result.products.map((product) => (
          <li key={product.id} className="h-full">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  )
}
