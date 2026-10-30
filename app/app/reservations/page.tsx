import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireProfile } from '@/lib/auth/session'
import { getDemoCheckout, listMyOrders } from '@/src/server/actions'
import { formatKobo } from '@/lib/format'
import { marketplaceTranslations } from '@/lib/marketplace-translations'
import DemoPaymentButton from '@/components/marketplace/DemoPaymentButton'

export const metadata: Metadata = { title: 'My orders — Argomart' }
type Query = { checkout?: string | string[] }
const first = (value?: string | string[]) => Array.isArray(value) ? value[0] : value

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { profile } = await requireProfile('/app/reservations')
  const t = marketplaceTranslations[profile.language === 'pcm' ? 'pcm' : 'en']
  const checkoutId = first((await searchParams).checkout)

  if (checkoutId) {
    let checkout
    try { checkout = await getDemoCheckout(checkoutId) } catch { notFound() }
    const totalKobo = (BigInt(checkout.amountKobo) + BigInt(checkout.feeKobo)).toString()
    return <div className="mx-auto max-w-3xl">
      <Link href="/app/marketplace" className="text-sm font-bold text-brand-700">← {t.continueShopping}</Link>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-700">{t.demo} · {t.orderReview}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">{t.orderReview}</h1>
      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm sm:p-7">
        <ul className="divide-y divide-gray-100">
          {checkout.lines.map((line) => <li key={line.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div><h2 className="font-bold text-gray-900">{line.title}</h2><p className="mt-1 text-sm text-gray-600">{t.orderQuantity}: {line.quantity} · {formatKobo(line.unitPriceKobo)} / {line.unit} · {line.state}</p></div>
            <span className="shrink-0 font-bold text-gray-900">{formatKobo(line.amountKobo)}</span>
          </li>)}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-gray-100 pt-5 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-gray-600">{t.subtotal}</dt><dd className="font-semibold text-gray-900">{formatKobo(checkout.amountKobo)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-600">{t.platformFee}</dt><dd className="font-semibold text-gray-900">{formatKobo(checkout.feeKobo)}</dd></div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-3 text-base"><dt className="font-bold text-gray-900">{t.total}</dt><dd className="font-extrabold text-gray-900">{formatKobo(totalKobo)}</dd></div>
        </dl>
        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{t.demoNotice}</p>
        {checkout.reservation ? <div className="mt-5 rounded-xl bg-green-50 px-4 py-4 text-green-900"><p className="font-bold">{t.reservationConfirmed}</p><p className="mt-1 text-sm">{t.reservationCode}: {checkout.reservation.id.slice(0, 8).toUpperCase()}</p></div>
          : checkout.status === 'pending' ? <div className="mt-5"><DemoPaymentButton checkoutId={checkout.id} label={t.completeDemoPayment} processingLabel={t.processing} failedLabel={t.paymentFailed}/></div>
          : <p className="mt-5 text-sm font-semibold text-gray-700">{checkout.status}</p>}
      </div>
    </div>
  }

  const orders = await listMyOrders()
  return <div className="mx-auto max-w-4xl">
    <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Marketplace</p>
    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">My orders</h1>
    <p className="mt-2 text-sm leading-relaxed text-gray-600">Orders you buy or sell through Argomart appear here.</p>
    {orders.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <h2 className="font-bold text-gray-900">{t.emptyOrder}</h2><p className="mt-2 text-sm text-gray-600">{t.emptyOrderHint}</p>
      <Link href="/app/marketplace" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white">{t.continueShopping}</Link>
    </div> : <ul className="mt-6 space-y-3">{orders.map((order) => <li key={order.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="font-bold text-gray-900">{t.order} {order.id.slice(0, 8).toUpperCase()}</h2><p className="mt-1 text-sm text-gray-600">{order.buyerId === profile.id ? t.buyerRole : t.sellerRole} · {new Date(order.createdAt).toLocaleDateString('en-NG')}</p>
        {order.checkoutId && order.buyerId === profile.id && <Link className="mt-2 inline-block text-sm font-bold text-brand-700 underline" href={`/app/reservations?checkout=${order.checkoutId}`}>{t.orderReview}</Link>}</div>
      <div className="flex items-center gap-4"><span className="font-bold text-gray-900">{formatKobo(order.amountKobo)}</span><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold capitalize text-gray-700">{order.status}</span></div>
    </li>)}</ul>}
  </div>
}
