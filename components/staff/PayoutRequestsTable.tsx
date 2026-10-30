'use client'

import { useActionState } from 'react'
import { formatKobo } from '@/lib/format'
import { idleFormState } from '@/lib/validation/form'
import { initiateFarmerPayoutAction } from '@/src/server/actions'

type PayoutRequestRow = {
  id: string; sellerName: string; amountKobo: bigint; status: 'requested' | 'processing' | 'paid' | 'failed' | 'rejected'
  bankName: string | null; accountLast4: string | null; requestedAt: Date; transferReference: string; failureReason: string | null
}

function ProcessButton({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(initiateFarmerPayoutAction.bind(null, requestId), idleFormState)
  return <form action={action} className="space-y-2">
    {state.message && <p role={state.status === 'error' ? 'alert' : 'status'} className={`text-xs ${state.status === 'error' ? 'text-red-700' : 'text-green-700'}`}>{state.message}</p>}
    <button disabled={pending} className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60">{pending ? 'Sending…' : 'Send test payout'}</button>
  </form>
}

export default function PayoutRequestsTable({ requests }: { requests: PayoutRequestRow[] }) {
  if (requests.length === 0) return <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">No farmer payout requests yet.</p>
  return <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white"><table className="w-full text-left text-sm">
    <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Farmer</th><th className="px-4 py-3">Payout account</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Requested</th><th className="px-4 py-3">Action</th></tr></thead>
    <tbody className="divide-y divide-gray-100">{requests.map((request) => <tr key={request.id}>
      <td className="px-4 py-4 font-semibold text-gray-900">{request.sellerName}</td><td className="px-4 py-4">{request.bankName ? `${request.bankName} •••• ${request.accountLast4}` : 'Account unavailable'}</td>
      <td className="px-4 py-4 font-bold tabular-nums">{formatKobo(request.amountKobo.toString())}</td><td className="px-4 py-4 capitalize">{request.status}{request.failureReason && <p className="mt-1 max-w-52 text-xs text-red-700">{request.failureReason}</p>}</td>
      <td className="px-4 py-4">{request.requestedAt.toLocaleDateString('en-NG')}<p className="mt-1 max-w-40 truncate font-mono text-xs text-gray-500">{request.transferReference}</p></td>
      <td className="px-4 py-4">{request.status === 'requested' || request.status === 'failed' ? <ProcessButton requestId={request.id} /> : '—'}</td>
    </tr>)}</tbody>
  </table></div>
}
