'use client'

import type { StoreOrder } from '@/src/server/actions'
import { formatKobo, formatDate } from '@/lib/format'

export default function CustomerPopover({ order }: { order: StoreOrder }) {
  return <details className="group relative">
    <summary className="cursor-pointer list-none font-semibold text-brand-800 underline decoration-brand-200 underline-offset-2">{order.customerName}</summary>
    <div className="absolute left-0 z-20 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-4 shadow-xl sm:w-80">
      <p className="font-bold text-gray-950">{order.customerName}</p>
      <p className="mt-2 text-sm text-gray-600">{order.customerOrderCount} paid {order.customerOrderCount === 1 ? 'checkout' : 'checkouts'}</p>
      <p className="text-sm text-gray-600">Total spent: <strong className="text-gray-900">{formatKobo(order.customerTotalPaidKobo)}</strong></p>
      <h3 className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-500">Recent store orders</h3>
      <ul className="mt-1 divide-y divide-gray-100">
        {order.customerRecentOrders.map((item) => <li key={item.id} className="flex justify-between gap-3 py-2 text-xs">
          <span><span className="block font-semibold text-gray-800">{item.status} · {formatDate(item.createdAt)}</span><span className="text-gray-500">{item.reference}</span></span>
          <span className="shrink-0 font-semibold text-gray-800">{formatKobo(item.amountKobo)}</span>
        </li>)}
      </ul>
    </div>
  </details>
}
