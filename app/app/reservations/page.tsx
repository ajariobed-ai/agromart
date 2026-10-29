import type { Metadata } from 'next'
import Link from 'next/link'
import { requireProfile } from '@/lib/auth/session'
import { listMyOrders } from '@/src/server/actions'
import { formatKobo } from '@/lib/format'

export const metadata: Metadata = { title: 'My orders — Argomart' }

export default async function OrdersPage() {
  const { profile } = await requireProfile('/app/reservations')
  const orders = await listMyOrders()

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Marketplace</p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">My orders</h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        Orders created through Argomart appear here with their server-verified status.
      </p>
      {orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
          <h2 className="font-bold text-gray-900">No orders yet</h2>
          <p className="mt-2 text-sm text-gray-600">Browse active produce listings to see what farmers have available.</p>
          <Link href="/app/marketplace" className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">Browse produce</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-gray-900">Order {order.id.slice(0, 8).toUpperCase()}</h2>
                <p className="mt-1 text-sm text-gray-600">
                  {order.buyerId === profile.id ? 'You are the buyer' : 'You are the seller'} · {new Date(order.createdAt).toLocaleDateString('en-NG')}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-gray-900">{formatKobo(order.amountKobo)}</span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold capitalize text-gray-700">{order.status}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Checkout and Paystack payment initiation are not connected yet. Pending orders do not mean payment was received.
      </p>
    </div>
  )
}
