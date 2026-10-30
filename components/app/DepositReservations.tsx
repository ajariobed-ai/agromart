import Link from 'next/link'
import { formatKobo } from '@/lib/format'

type DepositReservation = { id: string; checkoutId: string; expiresAt: string | null; totalKobo: string; depositKobo: string; balanceKobo: string }

export default function DepositReservations({ items }: { items: DepositReservation[] }) {
  if (!items.length) return null
  return <section aria-labelledby="deposit-reservations-title">
    <div className="flex items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Reservation deposits</p><h2 id="deposit-reservations-title" className="mt-1 text-xl font-bold text-gray-950">Balance due and pickup deadline</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950">{items.length} active</span></div>
    <ul className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">{items.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold text-gray-900">{formatKobo(item.depositKobo)} deposit · {formatKobo(item.totalKobo)} total</p><p className="mt-1 text-sm text-gray-600">Balance {formatKobo(item.balanceKobo)} · collect by {item.expiresAt ? new Date(item.expiresAt).toLocaleString('en-NG') : 'within 24 hours'}</p></div><Link href={`/app/reservations?checkout=${item.checkoutId}`} className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white">Pay balance / View order</Link></li>)}</ul>
  </section>
}
