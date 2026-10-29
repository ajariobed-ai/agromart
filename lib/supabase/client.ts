import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/types/database'
import { requireSupabaseConfig } from './config'

/**
 * Browser Supabase client. Uses the anon key only; every row it can reach is
 * filtered by Row Level Security.
 */
export function createClient() {
  const { url, anonKey } = requireSupabaseConfig()

  return createBrowserClient<Database>(url, anonKey)
}
