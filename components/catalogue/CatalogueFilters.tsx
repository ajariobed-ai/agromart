'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { inputClass, labelClass } from '@/components/ui/Field'

type CatalogueFiltersProps = {
  initialQuery: string
  initialCategory: string
  categories: string[]
  hasFilters: boolean
}

function buildHref(query: string, category: string): string {
  const params = new URLSearchParams()
  const trimmed = query.trim()

  if (trimmed) params.set('q', trimmed)
  if (category) params.set('category', category)

  const search = params.toString()
  return search ? `/app/catalogue?${search}` : '/app/catalogue'
}

/**
 * Search and category filter. Both controls submit through the URL so the
 * result is shareable, survives a refresh, and keeps the filtering on the
 * server where RLS applies.
 */
export default function CatalogueFilters({
  initialQuery,
  initialCategory,
  categories,
  hasFilters,
}: CatalogueFiltersProps) {
  const router = useRouter()
  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategory)
  const [isPending, startTransition] = useTransition()

  const navigate = (nextQuery: string, nextCategory: string) => {
    startTransition(() => {
      router.push(buildHref(nextQuery, nextCategory))
    })
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        navigate(query, category)
      }}
      className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end">
        <div>
          <label htmlFor="catalogue-search" className={labelClass}>
            Search products
          </label>
          <input
            id="catalogue-search"
            name="q"
            type="search"
            value={query}
            maxLength={80}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. fertilizer, maize seed"
            className={inputClass()}
          />
        </div>

        <div>
          <label htmlFor="catalogue-category" className={labelClass}>
            Category
          </label>
          <select
            id="catalogue-category"
            name="category"
            value={category}
            onChange={(event) => {
              const nextCategory = event.target.value
              setCategory(nextCategory)
              navigate(query, nextCategory)
            }}
            className={inputClass()}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-[46px] items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? 'Searching…' : 'Search'}
        </button>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setQuery('')
            setCategory('')
            navigate('', '')
          }}
          className="mt-3 text-sm font-semibold text-brand-700 underline-offset-2 hover:underline"
        >
          Clear search and filters
        </button>
      )}
    </form>
  )
}
