import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types/database'
import { requireSupabaseConfig } from './config'

/**
 * Server-side Supabase client for Server Components, Server Actions and Route
 * Handlers. In Next.js 16 `cookies()` is async.
 *
 * Cookie writes throw inside Server Components (they cannot set cookies); that
 * is expected and safe because `proxy.ts` refreshes the session cookies before
 * the request reaches the page.
 */
export async function createClient() {
  const cookieStore = await cookies()
  const { url, anonKey } = requireSupabaseConfig()

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Called from a Server Component. Session refresh happens in proxy.ts.
        }
      },
    },
  })
}
