'use client'

import { useMemo, useState } from 'react'
import type { StoreOrder } from '@/src/server/actions'
import OrderRow from './OrderRow'
import { isAwaitingPickup } from '@/lib/order-pickup'

type Tab = 'pending' | 'cancelled' | 'pickup' | 'all'
type Range = 'today' | 'week' | 'month' | 'all'
const PAGE_SIZE = 20

function withinRange(iso: string, range: Range): boolean {
  if (range === 'all') return true
  const date = new Date(iso)
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (range === 'today') return date >= start
  if (range === 'week') {
    const day = (start.getDay() + 6) % 7
    start.setDate(start.getDate() - day)
  } else start.setDate(1)
  return date >= start
}

export default function OrdersTable({ orders }: { orders: StoreOrder[] }) {
  const [tab, setTab] = useState<Tab>('pending')
  const [range, setRange] = useState<Range>('all')
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const filtered = useMemo(() => orders.filter((order) => {
    if (tab === 'pending' && order.status !== 'pending') return false
    if (tab === 'cancelled' && order.status !== 'cancelled') return false
    if (tab === 'pickup' && !order.lines.some((line) => isAwaitingPickup(order.status, line.pickupStatus))) return false
    if (tab === 'all' && status !== 'all' && order.status !== status) return false
    if (!withinRange(order.createdAt, range)) return false
    const q = query.trim().toLocaleLowerCase()
    return !q || order.customerName.toLocaleLowerCase().includes(q) || order.lines.some((line) => line.paystackReference.toLocaleLowerCase().includes(q))
  }), [orders, tab, status, range, query])
  const paginated = tab === 'all' || tab === 'pickup' ? filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : filtered
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  function selectTab(next: Tab) { setTab(next); setPage(1) }
  return <section>
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Order views">
      {([['pending', 'Pending'], ['cancelled', 'Failed / Cancelled'], ['pickup', 'Awaiting pickup'], ['all', 'Order History']] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => selectTab(key)} className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === key ? 'bg-brand-700 text-white' : 'border border-gray-200 bg-white text-gray-700'}`}>{label} <span className="ml-1 opacity-75">{key === 'pending' ? orders.filter((o) => o.status === 'pending').length : key === 'cancelled' ? orders.filter((o) => o.status === 'cancelled').length : key === 'pickup' ? orders.filter((o) => o.lines.some((line) => isAwaitingPickup(o.status, line.pickupStatus))).length : orders.length}</span></button>)}
    </div>
    <div className="mt-4 grid gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3">
      <label className="text-xs font-semibold text-gray-600">Date range<select value={range} onChange={(e) => { setRange(e.target.value as Range); setPage(1) }} className="mt-1 block w-full rounded-lg border-gray-300 bg-white p-2 text-sm text-gray-900"><option value="all">All time</option><option value="today">Today</option><option value="week">This week</option><option value="month">This month</option></select></label>
      <label className="text-xs font-semibold text-gray-600">Search customer or payment reference<input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Name or reference" className="mt-1 block w-full rounded-lg border-gray-300 bg-white p-2 text-sm text-gray-900" /></label>
      {tab === 'all' && <label className="text-xs font-semibold text-gray-600">Status<select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="mt-1 block w-full rounded-lg border-gray-300 bg-white p-2 text-sm text-gray-900"><option value="all">All statuses</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="cancelled">Cancelled</option></select></label>}
    </div>
    <p className="mt-4 text-sm text-gray-500">{filtered.length} {filtered.length === 1 ? 'checkout' : 'checkouts'}</p>
    {paginated.length ? <div className="mt-3 space-y-3">{paginated.map((order) => <OrderRow key={order.id} order={order} />)}</div> : <div className="mt-3 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">No orders match this view.</div>}
    {(tab === 'all' || tab === 'pickup') && pages > 1 && <div className="mt-4 flex items-center justify-between"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><span className="text-sm text-gray-600">Page {page} of {pages}</span><button disabled={page === pages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div>}
  </section>
}
