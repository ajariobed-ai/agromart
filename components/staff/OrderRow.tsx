'use client'

import { useState, useTransition } from 'react'
import type { StoreOrder } from '@/src/server/actions'
import { markOrderPickedUp, updateStoreOrderStatus } from '@/src/server/actions'
import { formatDate, formatKobo } from '@/lib/format'
import CustomerPopover from './CustomerPopover'
import OrderStatusBadge from './OrderStatusBadge'

export default function OrderRow({ order }: { order: StoreOrder }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  function changeStatus(status: 'paid' | 'cancelled') {
    const checkoutId = order.checkoutId
    if (!checkoutId) return
    setError('')
    startTransition(async () => {
      try { await updateStoreOrderStatus(checkoutId, status) }
      catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update this order.') }
    })
  }
  function markPickedUp(orderId: string) {
    setError('')
    startTransition(async () => {
      try { await markOrderPickedUp(orderId) }
      catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update pickup status.') }
    })
  }
  return <article className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3"><OrderStatusBadge status={order.status} /><CustomerPopover order={order} /><span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span></div>
        {order.paymentPlan === 'deposit' && <p className="mt-2 text-sm font-semibold text-amber-900">Deposit checkout · {order.depositAmountKobo ? `deposit ${formatKobo(order.depositAmountKobo)}` : '20% deposit'}{order.reservationExpiresAt ? ` · deadline ${formatDate(order.reservationExpiresAt)}` : ''}</p>}
        <div className="mt-2 space-y-2">{order.lines.map((line) => <div key={line.id} className="flex flex-wrap items-center gap-2 text-sm text-gray-700"><span>{line.title} × {line.quantity}</span>{line.pickupStatus === 'awaiting_pickup' && <><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">Awaiting pickup</span><button type="button" disabled={pending} onClick={() => markPickedUp(line.id)} className="rounded-md border border-brand-700 px-2.5 py-1 text-xs font-bold text-brand-800 disabled:opacity-50">{pending ? 'Updating…' : 'Mark picked up'}</button></>}{line.pickupStatus === 'picked_up' && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">Picked up</span>}</div>)}</div>
        <p className="mt-1 text-xs text-gray-500">Payment reference{order.lines.length > 1 ? 's' : ''}: {order.lines.map((line) => line.paystackReference).join(', ')}</p>
      </div>
      <div className="flex items-center justify-between gap-4 lg:block lg:text-right"><p className="text-lg font-bold tabular-nums text-gray-950">{formatKobo(order.amountKobo)}</p>
        {order.paidAt && <p className="text-xs text-gray-500">Paid {formatDate(order.paidAt)}</p>}</div>
    </div>
    <details className="mt-4 border-t border-gray-100 pt-3">
      <summary className="cursor-pointer text-sm font-semibold text-brand-800">Order details and reports</summary>
      <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
        <div><h3 className="font-bold text-gray-900">Items</h3><ul className="mt-1 space-y-1 text-gray-600">{order.lines.map((line) => <li key={line.id}>{line.title} — {line.quantity} {line.unit} · {formatKobo(line.amountKobo)}</li>)}</ul>
          <p className="mt-2 text-xs text-gray-500">Last updated {formatDate(order.updatedAt)}</p></div>
        <div><h3 className="font-bold text-gray-900">Reports</h3>{order.reports.length ? <ul className="mt-1 space-y-2">{order.reports.map((report) => <li key={report.id} className="rounded-lg bg-gray-50 p-3"><p className="text-gray-700">{report.note}</p><p className="mt-1 text-xs text-gray-500">{report.reporterName} · {report.status} · {formatDate(report.createdAt)}</p></li>)}</ul> : <p className="mt-1 text-gray-500">No reports filed.</p>}</div>
      </div>
    </details>
    {order.status === 'pending' && order.checkoutId && order.paymentPlan === 'full' && <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
      <button disabled={pending} onClick={() => changeStatus('paid')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{pending ? 'Updating…' : 'Mark paid (externally confirmed)'}</button>
      <button disabled={pending} onClick={() => changeStatus('cancelled')} className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 disabled:opacity-50">Cancel checkout</button>
    </div>}
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
  </article>
}
