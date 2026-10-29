import { cache } from 'react'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import type { AuthSessionUser, MarketplaceRole } from '@/src/server/auth'
import { getNeonAuth, isNeonAuthConfigured } from '@/src/server/auth'
import { safeNextPath } from './redirect'

export type SessionProfile = {
  user: AuthSessionUser
  profile: {
    id: string
    full_name: string
    phone: string | null
    email: string | null
    state: string | null
    role: MarketplaceRole
    language: 'en' | 'pcm'
    store_id: string
    created_at: string
  }
}

export function isUserRole(value: unknown): value is MarketplaceRole {
  return value === 'farmer' || value === 'staff' || value === 'owner'
}

/** Neon Auth verifies the session; application profile data and role come from Drizzle. */
export const getCurrentUser = cache(async (): Promise<AuthSessionUser | null> => {
  if (!isNeonAuthConfigured()) return null
  try {
    const { data } = await getNeonAuth().getSession()
    return data?.user ?? null
  } catch {
    return null
  }
})

export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser()
  if (!user || !process.env.DATABASE_URL) return null

  try {
    const [{ db, withDatabaseRetry }, { profiles }] = await Promise.all([
      import('@/src/db'),
      import('@/src/db/schema'),
    ])
    const [profile] = await withDatabaseRetry(() =>
      db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1)
    )
    if (!profile) return null

    return {
      id: profile.id,
      full_name: profile.fullName,
      phone: profile.phone,
      email: profile.email ?? user.email ?? null,
      state: profile.state,
      role: profile.role,
      language: profile.language === 'pcm' ? ('pcm' as const) : ('en' as const),
      store_id: profile.storeId,
      created_at: profile.createdAt.toISOString(),
    }
  } catch {
    return null
  }
})

export async function requireUser(nextPath = '/app'): Promise<AuthSessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(safeNextPath(nextPath))}`)
  return user
}

export async function requireProfile(nextPath = '/app'): Promise<SessionProfile> {
  const user = await requireUser(nextPath)
  const profile = await getCurrentProfile()
  if (!profile || !profile.full_name.trim() || !isUserRole(profile.role)) {
    redirect('/complete-profile')
  }
  return { user, profile }
}

export async function requireStaff(
  nextPath = '/app/staff'
): Promise<SessionProfile & { storeId: string }> {
  const session = await requireProfile(nextPath)
  if (session.profile.role !== 'staff' && session.profile.role !== 'owner') {
    redirect('/app?error=staff-only')
  }
  return { ...session, storeId: session.profile.store_id }
}
