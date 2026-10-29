'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function RetryButton({ label = 'Try again' }: { label?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
      className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isPending ? 'Loading…' : label}
    </button>
  )
}
