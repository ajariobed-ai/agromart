import { cache } from 'react'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import type { Profile, UserRole } from '@/lib/types/database'
import { safeNextPath } from './redirect'

export type SessionProfile = {
  user: User
  profile: Profile
}

export function isUserRole(value: unknown): value is UserRole {
  return value === 'farmer' || value === 'staff'
}

/**
 * Authoritative user lookup. Always calls Supabase Auth rather than trusting
 * the cookie payload, so a forged or stale cookie cannot reach a protected
 * page. Cached per request so layouts and pages do not repeat the call.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
})

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (error) return null

  return (data as Profile | null) ?? null
})

export async function requireUser(nextPath = '/app'): Promise<User> {
  const user = await getCurrentUser()

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(safeNextPath(nextPath))}`)
  }

  return user
}

/**
 * Requires a signed-in user with a complete, valid profile. A user whose
 * profile is missing, incomplete or has an unexpected role is sent to the
 * completion screen — staff access is never inferred.
 */
export async function requireProfile(nextPath = '/app'): Promise<SessionProfile> {
  const user = await requireUser(nextPath)
  const profile = await getCurrentProfile()

  if (!profile || !profile.full_name.trim() || !isUserRole(profile.role)) {
    redirect('/complete-profile')
  }

  return { user, profile }
}

/**
 * Staff-only guard used on the server. RLS independently enforces store
 * scoping, so this is defence in depth rather than the only gate.
 */
export async function requireStaff(
  nextPath = '/app/staff'
): Promise<SessionProfile & { storeId: string }> {
  const session = await requireProfile(nextPath)

  if (session.profile.role !== 'staff') {
    redirect('/app?error=staff-only')
  }

  if (!session.profile.store_id) {
    redirect('/app/staff?setup=store')
  }

  return { ...session, storeId: session.profile.store_id }
}
