export type SupabaseConfig = {
  url: string
  anonKey: string
}

/**
 * Reads the public Supabase configuration. Returns null when the project has
 * not been connected yet, so pages can show setup guidance instead of crashing.
 *
 * Only NEXT_PUBLIC_* values are read here. The service-role key is never part
 * of any client or server-rendered flow.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) return null

  return { url, anonKey }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null
}

export function requireSupabaseConfig(): SupabaseConfig {
  const config = getSupabaseConfig()

  if (!config) {
    throw new Error(
      'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.'
    )
  }

  return config
}
