'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { completeDemoPayment } from '@/src/server/actions'

export default function DemoPaymentButton({ checkoutId, label, processingLabel, failedLabel }: { checkoutId: string; label: string; processingLabel: string; failedLabel: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  return <div>
    <button type="button" disabled={pending} onClick={() => {
      setError('')
      startTransition(async () => {
        try { await completeDemoPayment(checkoutId); router.refresh() }
        catch (cause) { setError(cause instanceof Error ? cause.message : failedLabel) }
      })
    }} className="min-h-12 rounded-full bg-[#1f6b3f] px-7 text-sm font-bold uppercase text-white disabled:opacity-60">
      {pending ? processingLabel : label}
    </button>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </div>
}
