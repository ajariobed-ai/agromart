import 'server-only'

import { cache } from 'react'
import { createNeonAuth } from '@neondatabase/auth/next/server'
import { and, eq } from 'drizzle-orm'
import { profiles, stores, userRole } from '@/src/db/schema'

export function isNeonAuthConfigured(): boolean {
  return Boolean(
    process.env.NEON_AUTH_BASE_URL &&
      process.env.NEON_AUTH_COOKIE_SECRET &&
      process.env.NEON_AUTH_COOKIE_SECRET.length >= 32
  )
}

export function getNeonAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL
  const secret = process.env.NEON_AUTH_COOKIE_SECRET
  if (!baseUrl || !secret || secret.length < 32) {
    throw new Error('Set NEON_AUTH_BASE_URL and a NEON_AUTH_COOKIE_SECRET of at least 32 characters.')
  }
  return createNeonAuth({ baseUrl, cookies: { secret } })
}

export type MarketplaceRole = (typeof userRole.enumValues)[number]
export type MarketplaceProfile = typeof profiles.$inferSelect
export type AuthSessionUser = NonNullable<
  NonNullable<Awaited<ReturnType<ReturnType<typeof getNeonAuth>['getSession']>>['data']>['user']
>
export type CurrentMarketplaceUser = {
  user: AuthSessionUser
  profile: MarketplaceProfile
  storeId: string
  role: MarketplaceRole
}

/** Called from the server-side Neon Auth signup flow; conflict-safe for retries. */
export async function createFarmerProfileAfterSignup(input: {
  id: string
  email: string
  fullName: string
  phone: string
  state: string
  language?: 'en' | 'pcm'
}): Promise<MarketplaceProfile> {
  const { db, withDatabaseRetry } = await import('@/src/db')
  const storeRows = await withDatabaseRetry(() => db.select({ id: stores.id }).from(stores).limit(2))
  if (storeRows.length !== 1) {
    throw new Error('Exactly one marketplace store must be seeded before signup.')
  }
  const storeId = storeRows[0].id

  await withDatabaseRetry(() =>
    db
      .insert(profiles)
      .values({
        id: input.id,
        storeId,
        role: 'farmer',
        fullName: input.fullName,
        phone: input.phone || null,
        state: input.state,
        email: input.email,
        language: input.language ?? 'en',
      })
      .onConflictDoNothing({ target: profiles.id })
  )

  const [profile] = await withDatabaseRetry(() =>
    db
      .select()
      .from(profiles)
      .where(and(eq(profiles.id, input.id), eq(profiles.storeId, storeId)))
      .limit(1)
  )

  if (!profile) throw new Error('Could not create the marketplace profile.')
  return profile
}

/** Session identity is verified by Neon Auth; role and store always come from profiles. */
export const getCurrentUser = cache(async (): Promise<CurrentMarketplaceUser> => {
  const { data, error } = await getNeonAuth().getSession()
  if (error || !data?.user) throw new Error('Authentication required.')
  const { db, withDatabaseRetry } = await import('@/src/db')

  // Bootstrap lookup uses the authenticated primary key because store_id is not
  // available until the server reads this profile row.
  const [profile] = await withDatabaseRetry(() =>
    db.select().from(profiles).where(eq(profiles.id, data.user.id)).limit(1)
  )

  if (!profile) throw new Error('Marketplace profile is missing.')
  return { user: data.user, profile, storeId: profile.storeId, role: profile.role }
})

export async function requireRole(...roles: MarketplaceRole[]): Promise<CurrentMarketplaceUser> {
  const current = await getCurrentUser()
  if (!roles.includes(current.role)) throw new Error('You are not allowed to do that.')
  return current
}
