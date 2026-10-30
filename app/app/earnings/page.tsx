import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { formatKobo } from '@/lib/format'
import { requireProfile } from '@/lib/auth/session'
import { getFarmerPayoutPageData } from '@/src/server/actions'
import { PayoutAccountForm, PayoutRequestForm } from '@/components/app/PayoutForms'

export const metadata: Metadata = { title: 'Sales and payouts — Argomart' }

export default async function FarmerEarningsPage() {
  const { profile } = await requireProfile('/app/earnings')
  if (profile.role !== 'farmer') redirect('/app')
  const data = await getFarmerPayoutPageData()
  return <div className="mx-auto max-w-5xl space-y-7">
    <header><p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Farmer sales</p><h1 className="mt-1 text-3xl font-extrabold text-gray-950">Sales & payouts</h1><p className="mt-2 max-w-2xl text-sm text-gray-600">You receive 90% of each completed sale. Argomart’s 10% commission is deducted from your sale proceeds.</p></header>
    <section aria-label="Sales summary" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ['Gross sales', data.grossKobo], ['Argomart commission', data.commissionKobo], ['Net earned', data.netKobo], ['Available for payout', data.availableKobo],
      ].map(([label, value]) => <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5"><p className="text-sm text-gray-600">{label}</p><p className="mt-2 text-xl font-extrabold tabular-nums text-gray-950">{formatKobo(value)}</p></div>)}
    </section>
    <div className="grid gap-5 lg:grid-cols-2"><PayoutAccountForm />
      {data.account?.configured && BigInt(data.availableKobo) > BigInt(0)
        ? <PayoutRequestForm />
        : <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-5"><h2 className="font-bold text-gray-950">Request a payout</h2><p className="mt-2 text-sm text-gray-600">Save a Paystack payout account and complete a sale to request your available proceeds.</p></div>}
    </div>
    {data.account && <p className="text-sm text-gray-600">Saved payout account: {data.account.bankName} ending in {data.account.accountLast4}.</p>}
    <section><h2 className="text-xl font-bold text-gray-950">Sales</h2><p className="mt-1 text-sm text-gray-600">Your 10% commission and net proceeds for each paid order.</p>
      {data.sales.length === 0 ? <p className="mt-3 rounded-xl bg-white p-5 text-sm text-gray-600">Your paid produce sales will appear here.</p> : <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Paid</th><th className="px-4 py-3">Produce</th><th className="px-4 py-3">Gross</th><th className="px-4 py-3">10% commission</th><th className="px-4 py-3">You receive</th></tr></thead><tbody className="divide-y divide-gray-100">{data.sales.map((sale) => <tr key={sale.id}><td className="px-4 py-3">{new Date(sale.paidAt).toLocaleDateString('en-NG')}</td><td className="px-4 py-3">{sale.title} × {sale.quantity}</td><td className="px-4 py-3">{formatKobo(sale.grossKobo)}</td><td className="px-4 py-3">{formatKobo(sale.commissionKobo)}</td><td className="px-4 py-3 font-semibold">{formatKobo(sale.netKobo)}</td></tr>)}</tbody></table></div>}
    </section>
    <section><h2 className="text-xl font-bold text-gray-950">Payout history</h2>
      {data.requests.length === 0 ? <p className="mt-3 rounded-xl bg-white p-5 text-sm text-gray-600">No payout requests yet.</p> : <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Requested</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Reference</th></tr></thead><tbody className="divide-y divide-gray-100">{data.requests.map((request) => <tr key={request.id}><td className="px-4 py-3">{new Date(request.requestedAt).toLocaleDateString('en-NG')}</td><td className="px-4 py-3 font-semibold">{formatKobo(request.amountKobo)}</td><td className="px-4 py-3 capitalize">{request.status}</td><td className="px-4 py-3 font-mono text-xs">{request.transferReference}</td></tr>)}</tbody></table></div>}
    </section>
  </div>
}
