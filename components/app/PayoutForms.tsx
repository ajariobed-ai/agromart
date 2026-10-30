'use client'

import { useActionState } from 'react'
import { idleFormState } from '@/lib/validation/form'
import { requestFarmerPayoutAction, saveFarmerPayoutAccountAction } from '@/src/server/actions'

function FormMessage({ state }: { state: { status: string; message?: string } }) {
  if (!state.message) return null
  return <p role={state.status === 'error' ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${state.status === 'error' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>{state.message}</p>
}

export function PayoutAccountForm() {
  const [state, action, pending] = useActionState(saveFarmerPayoutAccountAction, idleFormState)
  return <form action={action} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
    <div><h2 className="font-bold text-gray-950">Payout account</h2><p className="mt-1 text-sm text-gray-600">Add your Nigerian bank details. Paystack stores the recipient; Argomart keeps only the bank name and last four digits.</p></div>
    <label className="block text-sm font-medium text-gray-700">10-digit account number<input required name="accountNumber" inputMode="numeric" autoComplete="off" maxLength={10} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" /></label>
    <label className="block text-sm font-medium text-gray-700">Paystack bank code<input required name="bankCode" inputMode="numeric" autoComplete="off" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="For example, 044" /></label>
    <FormMessage state={state} />
    <button disabled={pending} className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Saving…' : 'Save payout account'}</button>
  </form>
}

export function PayoutRequestForm() {
  const [state, action, pending] = useActionState(requestFarmerPayoutAction, idleFormState)
  return <form action={action} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
    <div><h2 className="font-bold text-gray-950">Request a payout</h2><p className="mt-1 text-sm text-gray-600">The requested amount is held from your available balance while the owner reviews and sends it.</p></div>
    <label className="block text-sm font-medium text-gray-700">Amount in naira<input required name="amountNaira" inputMode="decimal" placeholder="5000.00" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" /></label>
    <FormMessage state={state} />
    <button disabled={pending} className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Submitting…' : 'Submit payout request'}</button>
  </form>
}
