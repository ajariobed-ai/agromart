import { formatDate, formatKobo } from '@/lib/format'

export type PurchasedPickupItem = {
  id: string; title: string; quantity: number; unit: string; amountKobo: string
  sellerName: string; sellerPhone: string | null; paidAt: string | null
}

export default function BuyerPickupList({ items, itemCount }: { items: PurchasedPickupItem[]; itemCount: number }) {
  return <section aria-labelledby="items-to-pickup-title">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Your paid orders</p><h2 id="items-to-pickup-title" className="mt-1 text-xl font-bold text-gray-950">Items to pick up</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
    {items.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-5 text-sm text-gray-600">You have no paid items waiting for pickup.</p> : <ul className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">{items.map((item) => <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-semibold text-gray-950">{item.title} × {item.quantity} {item.unit}</h3><p className="mt-1 text-sm text-gray-600">Seller: {item.sellerName}{item.sellerPhone ? <> · <a href={`tel:${item.sellerPhone}`} className="font-medium text-brand-700 underline">{item.sellerPhone}</a></> : null}</p><p className="mt-1 text-xs text-gray-500">Paid {item.paidAt ? formatDate(item.paidAt) : 'date unavailable'} · {formatKobo(item.amountKobo)}</p></div><span className="inline-flex w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Awaiting pickup</span></li>)}</ul>}
  </section>
}
