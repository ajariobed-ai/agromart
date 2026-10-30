'use client'

import { useState, useTransition } from 'react'
import { formatDate, formatKobo } from '@/lib/format'
import { markOrderPickedUp } from '@/src/server/actions'

export type PickupOrderItem = {
  id: string; title: string; quantity: number; unit: string; amountKobo: string
  buyerName: string; buyerPhone: string | null; paidAt: string | null
}

export default function PickupList({ items, itemCount }: { items: PickupOrderItem[]; itemCount: number }) {
  const [pendingId, setPendingId] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  function markPickedUp(id: string) {
    setError('')
    setPendingId(id)
    startTransition(async () => {
      try { await markOrderPickedUp(id) }
      catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update pickup status.') }
      finally { setPendingId('') }
    })
  }
  return <section aria-labelledby="pickup-list-title">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Paid orders</p><h2 id="pickup-list-title" className="mt-1 text-xl font-bold text-gray-950">Awaiting customer pickup</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">{itemCount} {itemCount === 1 ? 'item' : 'items'} waiting</span></div>
    {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    {items.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-5 text-sm text-gray-600">No paid items are waiting for pickup.</p> : <ul className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">{items.map((item) => <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-semibold text-gray-950">{item.title} × {item.quantity} {item.unit}</h3><p className="mt-1 text-sm text-gray-600">Customer: {item.buyerName}{item.buyerPhone ? ` · ${item.buyerPhone}` : ''}</p><p className="mt-1 text-xs text-gray-500">Paid {item.paidAt ? formatDate(item.paidAt) : 'date unavailable'} · {formatKobo(item.amountKobo)}</p></div><button type="button" disabled={pending} onClick={() => markPickedUp(item.id)} className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{pending && pendingId === item.id ? 'Updating…' : 'Mark picked up'}</button></li>)}</ul>}
  </section>
}
