'use client'

import { useActionState, useState } from 'react'
import ProductForm from '@/components/staff/ProductForm'
import StockBadge from '@/components/staff/StockBadge'
import { formatDate, formatNaira } from '@/lib/format'
import type { Product } from '@/lib/types/database'
import { idleFormState } from '@/lib/validation/form'
import {
  setProductActiveAction,
  updateQuantityAction,
} from '@/app/app/staff/products/actions'

type StaffProductRowProps = {
  product: Product
  categories: string[]
}

export default function StaffProductRow({ product, categories }: StaffProductRowProps) {
  const [editing, setEditing] = useState(false)
  const [quantityState, quantityAction, quantityPending] = useActionState(
    updateQuantityAction,
    idleFormState
  )
  const [activeState, activeAction, activePending] = useActionState(
    setProductActiveAction,
    idleFormState
  )

  if (editing) {
    return (
      <li>
        <ProductForm
          mode="edit"
          product={product}
          categories={categories}
          onDone={() => setEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StockBadge product={product} />
            {product.category && (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                {product.category}
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-bold text-gray-900">{product.name}</h3>
          <p className="mt-1 text-sm text-gray-600">
            {formatNaira(Number(product.price))} / {product.unit}
            <span className="mx-2 text-gray-300" aria-hidden="true">
              |
            </span>
            {product.quantity_available} in stock
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Last updated {formatDate(product.updated_at)}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              Edit details
            </button>

            <form
              action={activeAction}
              onSubmit={(event) => {
                const message = product.is_active
                  ? `Hide “${product.name}” from the catalogue? Farmers will stop seeing it, but no data is deleted.`
                  : `Show “${product.name}” in the catalogue again?`
                if (!window.confirm(message)) {
                  event.preventDefault()
                }
              }}
            >
              <input type="hidden" name="productId" value={product.id} />
              <input
                type="hidden"
                name="isActive"
                value={product.is_active ? 'false' : 'true'}
              />
              <button
                type="submit"
                disabled={activePending}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                  product.is_active
                    ? 'border border-red-200 bg-white text-red-700 hover:bg-red-50'
                    : 'border border-brand-200 bg-white text-brand-700 hover:bg-brand-50'
                }`}
              >
                {activePending
                  ? 'Saving…'
                  : product.is_active
                    ? 'Hide product'
                    : 'Show product'}
              </button>
            </form>
          </div>

          <form action={quantityAction} className="flex items-end gap-2">
            <input type="hidden" name="productId" value={product.id} />
            <div>
              <label
                htmlFor={`quantity-${product.id}`}
                className="block text-xs font-semibold text-gray-600"
              >
                Update quantity
              </label>
              <input
                key={product.quantity_available}
                id={`quantity-${product.id}`}
                name="quantityAvailable"
                type="number"
                min={0}
                max={1_000_000}
                step={1}
                defaultValue={product.quantity_available}
                className="mt-1 w-28 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
            <button
              type="submit"
              disabled={quantityPending}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {quantityPending ? 'Saving…' : 'Save'}
            </button>
          </form>
        </div>
      </div>

      {activeState.status === 'error' && activeState.message && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {activeState.message}
        </p>
      )}

      {quantityState.status === 'error' && quantityState.message && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {quantityState.message}
        </p>
      )}
      {quantityState.status === 'success' && quantityState.message && (
        <p role="status" className="mt-3 text-sm font-medium text-brand-700">
          {quantityState.message}
        </p>
      )}
    </li>
  )
}
