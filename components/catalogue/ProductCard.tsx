import { formatNaira, getStockStatus, stockLabel, type StockStatus } from '@/lib/format'
import type { ProductWithStore } from '@/lib/types/database'

const badgeStyles: Record<StockStatus, string> = {
  available: 'bg-brand-50 text-brand-800 ring-brand-200',
  low: 'bg-amber-50 text-amber-900 ring-amber-200',
  'sold-out': 'bg-gray-100 text-gray-700 ring-gray-200',
  unavailable: 'bg-gray-100 text-gray-500 ring-gray-200',
}

export default function ProductCard({ product }: { product: ProductWithStore }) {
  const storeIsActive = product.store?.is_active ?? true
  const status = getStockStatus(product, storeIsActive)

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {product.image_url && (
        // Image hosts are not known in advance, so next/image configuration
        // would have to allow every HTTPS origin. A plain img keeps that safe.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image_url}
          alt=""
          loading="lazy"
          className="h-40 w-full border-b border-gray-100 object-cover"
        />
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {product.category && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
              {product.category}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${badgeStyles[status]}`}
          >
            {stockLabel(status)}
          </span>
        </div>

        <h2 className="mt-3 text-base font-bold leading-snug text-gray-900">
          {product.name}
        </h2>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>
        )}

        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="text-lg font-extrabold text-gray-900">
            {formatNaira(Number(product.price))}
            <span className="ml-1 text-xs font-semibold text-gray-500">
              / {product.unit}
            </span>
          </p>

          <p className="text-right text-xs font-semibold text-gray-600">
            {status === 'available' && `${product.quantity_available} available`}
            {status === 'low' && `Only ${product.quantity_available} left`}
            {status === 'sold-out' && 'Out of stock'}
            {status === 'unavailable' && 'Not available'}
          </p>
        </div>

        <p className="mt-auto pt-4 text-xs text-gray-500">
          {product.store?.name ?? 'Partner store'}
          {product.store?.state ? ` · ${product.store.state}` : ''}
        </p>
      </div>
    </article>
  )
}
