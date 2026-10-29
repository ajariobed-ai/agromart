'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/client'

/**
 * Realtime is used only as a change signal: when a product row changes, the
 * server component re-renders and re-reads through RLS. The browser never
 * receives product rows from the realtime channel, so a permissive channel
 * cannot leak stock that RLS would hide on a normal query.
 */
export default function LiveStock() {
  const router = useRouter()
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const supabase = createClient()
    const channel = supabase
      .channel('catalogue-product-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          router.refresh()
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED')
      })

    return () => {
      setConnected(false)
      void supabase.removeChannel(channel)
    }
  }, [router])

  return (
    <p className="inline-flex items-center gap-2 text-xs font-medium text-gray-500">
      <span
        className={`h-2 w-2 rounded-full ${connected ? 'bg-brand-600' : 'bg-gray-300'}`}
        aria-hidden="true"
      />
      {connected
        ? 'Live stock — updates automatically'
        : 'Stock updates automatically when store staff change it'}
    </p>
  )
}
