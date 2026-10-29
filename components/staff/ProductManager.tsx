'use client'

import { useState } from 'react'
import ProductForm from '@/components/staff/ProductForm'
import StaffProductRow from '@/components/staff/StaffProductRow'
import type { Product } from '@/lib/types/database'

type ProductManagerProps = {
  products: Product[]
  categories: string[]
}

export default function ProductManager({ products, categories }: ProductManagerProps) {
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-gray-700">
          {products.length} {products.length === 1 ? 'product' : 'products'} in your store
          {products.some((product) => !product.is_active) && (
            <span className="ml-1 font-normal text-gray-500">
              (including hidden products)
            </span>
          )}
        </p>

        <button
          type="button"
          onClick={() => setShowCreate((current) => !current)}
          className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          {showCreate ? 'Close form' : 'Add product'}
        </button>
      </div>

      {showCreate && (
        <div className="mt-4">
          <ProductForm
            mode="create"
            categories={categories}
            onDone={() => setShowCreate(false)}
          />
        </div>
      )}

      {products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h2 className="text-base font-bold text-gray-900">No products yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
            Add the first product to your store. It will appear in the catalogue as soon as
            it is saved, unless you hide it later.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {products.map((product) => (
            <StaffProductRow
              key={product.id}
              product={product}
              categories={categories}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
