'use client'

import { useState, useTransition } from 'react'
import { initializePaystackCheckout } from '@/src/server/actions'

export default function PaystackPaymentButton({ checkoutId, purpose = 'full', initialError }: { checkoutId: string; purpose?: 'full' | 'deposit' | 'balance'; initialError?: string }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState(initialError ?? '')
  return <div>
    <button type="button" disabled={pending} onClick={() => {
      setError('')
      startTransition(async () => {
        try {
          const { authorizationUrl } = await initializePaystackCheckout(checkoutId, purpose)
          window.location.assign(authorizationUrl)
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : 'Could not start Paystack checkout.')
        }
      })
    }} className="min-h-12 rounded-full bg-[#1f6b3f] px-7 text-sm font-bold uppercase text-white disabled:opacity-60">
      {pending ? 'Connecting to Paystack…' : purpose === 'deposit' ? 'Pay 20% deposit' : purpose === 'balance' ? 'Pay remaining balance' : 'Pay in full with Paystack'}
    </button>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </div>
}
