import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireProfile } from '@/lib/auth/session'
import { getCheckout, listMyOrders } from '@/src/server/actions'
import { formatKobo } from '@/lib/format'
import { marketplaceTranslations } from '@/lib/marketplace-translations'
import PaystackPaymentButton from '@/components/marketplace/PaystackPaymentButton'
import { countAwaitingPickupItems } from '@/lib/order-pickup'

export const metadata: Metadata = { title: 'My orders — Argomart' }
type Query = { checkout?: string | string[]; payment?: string | string[] }
const first = (value?: string | string[]) => Array.isArray(value) ? value[0] : value

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { profile } = await requireProfile('/app/reservations')
  const t = marketplaceTranslations[profile.language === 'pcm' ? 'pcm' : 'en']
  const params = await searchParams
  const checkoutId = first(params.checkout)
  const paymentStatus = first(params.payment)
  const paymentError = paymentStatus === 'failed'
    ? 'Payment was not completed. You can try again.'
    : paymentStatus === 'verification-error'
      ? 'We could not confirm this payment yet. Check your order status or retry shortly.'
      : paymentStatus === 'configuration-error'
        ? 'Paystack Test Mode is not configured on this server.'
        : undefined

  if (checkoutId) {
    let checkout
    try { checkout = await getCheckout(checkoutId) } catch { notFound() }
    const totalKobo = (BigInt(checkout.amountKobo) + BigInt(checkout.feeKobo)).toString()
    const depositAttempt = checkout.attempts.find((attempt) => attempt.purpose === 'deposit' && attempt.status === 'paid')
    const balanceAttempt = checkout.attempts.find((attempt) => attempt.purpose === 'balance' && attempt.status === 'paid')
    const depositKobo = checkout.depositAmountKobo?.toString() ?? depositAttempt?.amountKobo ?? ((BigInt(totalKobo) + BigInt(2)) / BigInt(5)).toString()
    const balanceKobo = (BigInt(totalKobo) - BigInt(depositKobo)).toString()
    const awaitingPickupCount = countAwaitingPickupItems(checkout.lines.map((line) => ({
      orderStatus: checkout.status, pickupStatus: line.pickupStatus, quantity: line.quantity,
    })))
    return <div className="mx-auto max-w-3xl">
      <Link href="/app/marketplace" className="text-sm font-bold text-brand-700">← {t.continueShopping}</Link>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-700">{t.orderReview}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">{t.orderReview}</h1>
      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm sm:p-7">
        <ul className="divide-y divide-gray-100">
          {checkout.lines.map((line) => <li key={line.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div><h2 className="font-bold text-gray-900">{line.title}</h2><p className="mt-1 text-sm text-gray-600">{t.orderQuantity}: {line.quantity} · {formatKobo(line.unitPriceKobo)} / {line.unit} · {line.state}</p>{line.pickupStatus === 'awaiting_pickup' && <p className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Awaiting pickup</p>}{line.pickupStatus === 'picked_up' && <p className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Picked up</p>}{line.pickupStatus === 'expired' && <p className="mt-2 inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-900">Reservation expired</p>}</div>
            <span className="shrink-0 font-bold text-gray-900">{formatKobo(line.amountKobo)}</span>
          </li>)}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-gray-100 pt-5 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-gray-600">{t.subtotal}</dt><dd className="font-semibold text-gray-900">{formatKobo(checkout.amountKobo)}</dd></div>
          {BigInt(checkout.feeKobo) > BigInt(0) && <div className="flex justify-between gap-4"><dt className="text-gray-600">{t.platformFee}</dt><dd className="font-semibold text-gray-900">{formatKobo(checkout.feeKobo)}</dd></div>}
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-3 text-base"><dt className="font-bold text-gray-900">{t.total}</dt><dd className="font-extrabold text-gray-900">{formatKobo(totalKobo)}</dd></div>
        </dl>
        {BigInt(checkout.feeKobo) === BigInt(0) && <p className="mt-3 text-xs text-gray-500">The farmer’s Argomart commission is deducted from their sale proceeds; it is not added to your checkout total.</p>}
        {checkout.status === 'pending' && <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Paystack Test Mode: complete payment with Paystack’s test payment details. No real money will be charged.</p>}
        {checkout.status !== 'pending' && checkout.paymentMode === 'demo' && <p className="mt-5 rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">Legacy simulated checkout. No real payment was processed.</p>}
        {checkout.paymentPlan === 'deposit' && <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-4 text-sm text-brand-950"><p className="font-bold">Reservation deposit: {formatKobo(depositKobo)}</p><p className="mt-1">Full total: {formatKobo(totalKobo)} · Remaining balance: {formatKobo(balanceKobo)}</p></div>}
        {checkout.reservation ? <div className="mt-5 rounded-xl bg-green-50 px-4 py-4 text-green-900"><p className="font-bold">{checkout.reservation.status === 'expired' || checkout.reservation.status === 'partially_expired' ? 'Reservation deadline passed' : checkout.reservation.status === 'completed' ? 'All items picked up' : t.reservationConfirmed}</p><p className="mt-1 text-sm">{t.reservationCode}: {checkout.reservation.id.slice(0, 8).toUpperCase()}</p>{checkout.reservation.expiresAt && checkout.reservation.status === 'confirmed' && <p className="mt-2 text-sm">Pay the remaining balance and collect by {new Date(checkout.reservation.expiresAt).toLocaleString('en-NG')}.</p>}{awaitingPickupCount > 0 && checkout.status === 'paid' && <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950">{awaitingPickupCount} {awaitingPickupCount === 1 ? 'item is' : 'items are'} awaiting pickup.</p>}{checkout.status === 'pending' && checkout.reservation.status === 'confirmed' && <div className="mt-4"><PaystackPaymentButton checkoutId={checkout.id} purpose="balance" initialError={paymentError}/></div>}{checkout.refunds.map((refund, index) => <p key={`${refund.createdAt}-${index}`} className="mt-2 text-xs">Refund {formatKobo(refund.amountKobo)}: {refund.status} · {refund.reason}</p>)}{balanceAttempt && <p className="mt-2 text-xs">Remaining balance paid {balanceAttempt.paidAt ? new Date(balanceAttempt.paidAt).toLocaleString('en-NG') : 'successfully'}.</p>}</div>
          : checkout.status === 'pending' ? <div className="mt-5">{paymentStatus === 'processing'
            ? <p role="status" className="text-sm text-amber-900">Payment is still processing. Refresh this page in a moment to check its status.</p>
            : depositAttempt ? <div><p className="mb-3 text-sm text-gray-700">Your items are reserved for 24 hours. Pay the remaining {formatKobo(balanceKobo)} before the deadline to collect them.</p><PaystackPaymentButton checkoutId={checkout.id} purpose="balance" initialError={paymentError}/></div>
            : <div className="space-y-3"><p className="text-sm text-gray-700">Choose full payment or reserve this basket with a 20% deposit. The remaining balance and pickup are due within 24 hours after the deposit is confirmed. Uncollected items expire and their deposit share is forfeited.</p><p className="text-sm font-semibold">Deposit {formatKobo(depositKobo)} · Balance {formatKobo(balanceKobo)}</p><div className="flex flex-wrap gap-3"><PaystackPaymentButton checkoutId={checkout.id} purpose="full" initialError={paymentError}/><PaystackPaymentButton checkoutId={checkout.id} purpose="deposit"/></div></div>}</div>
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
        {order.buyerId === profile.id && order.pickupStatus === 'awaiting_pickup' && <span className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Awaiting pickup</span>}
        {order.buyerId === profile.id && order.pickupStatus === 'picked_up' && <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Picked up</span>}
        {order.buyerId === profile.id && order.pickupStatus === 'expired' && <span className="mt-2 inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-900">Reservation expired</span>}
        {order.checkoutId && order.buyerId === profile.id && <Link className="mt-2 inline-block text-sm font-bold text-brand-700 underline" href={`/app/reservations?checkout=${order.checkoutId}`}>{t.orderReview}</Link>}</div>
      <div className="flex items-center gap-4"><span className="font-bold text-gray-900">{formatKobo(order.amountKobo)}</span><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold capitalize text-gray-700">{order.status}</span></div>
    </li>)}</ul>}
  </div>
}
