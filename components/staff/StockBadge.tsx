import { getStockStatus, stockLabel } from '@/lib/format'
import type { Product } from '@/lib/types/database'

const styles = {
  available: 'bg-brand-50 text-brand-800 ring-brand-200',
  low: 'bg-amber-50 text-amber-900 ring-amber-200',
  'sold-out': 'bg-gray-100 text-gray-700 ring-gray-200',
  unavailable: 'bg-gray-100 text-gray-500 ring-gray-200',
}

export default function StockBadge({
  product,
}: {
  product: Pick<Product, 'is_active' | 'quantity_available'>
}) {
  if (!product.is_active) {
    return (
      <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-gray-600 ring-1 ring-inset ring-gray-200">
        Hidden
      </span>
    )
  }

  const status = getStockStatus(product)

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${styles[status]}`}
    >
      {stockLabel(status)}
    </span>
  )
}
