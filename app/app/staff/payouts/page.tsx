import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { requireProfile } from '@/lib/auth/session'
import { listOwnerPayoutRequests } from '@/src/server/actions'
import PayoutRequestsTable from '@/components/staff/PayoutRequestsTable'

export const metadata: Metadata = { title: 'Farmer payouts — Argomart' }

export default async function StaffPayoutsPage() {
  const { profile } = await requireProfile('/app/staff/payouts')
  if (profile.role !== 'owner') redirect('/app/staff')
  const requests = await listOwnerPayoutRequests()
  return <div className="space-y-6">
    <header><p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Store operations</p><h1 className="mt-1 text-3xl font-extrabold text-gray-950">Farmer payouts</h1><p className="mt-2 max-w-2xl text-sm text-gray-600">Review payout requests and initiate Paystack Test Mode transfers. Check your Paystack test dashboard if a transfer remains processing.</p></header>
    <PayoutRequestsTable requests={requests} />
  </div>
}
