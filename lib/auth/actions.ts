'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { validateProfileFields } from '@/lib/validation/auth'
import { isNigerianState } from '@/lib/nigeria-states'
import { errorState, successState, type FormState } from '@/lib/validation/form'
import { getCurrentUser } from './session'
import { getNeonAuth, isNeonAuthConfigured } from '@/src/server/auth'
import { profiles } from '@/src/db/schema'
import { and, eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { PLANTING_TIPS_DISMISSED_COOKIE, PLANTING_TIPS_LOGIN_COOKIE } from '@/lib/planting-tips-session'

export async function signOutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(PLANTING_TIPS_LOGIN_COOKIE)
  cookieStore.delete(PLANTING_TIPS_DISMISSED_COOKIE)
  if (isNeonAuthConfigured()) await getNeonAuth().signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}

export async function saveProfileAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return errorState('Your session has expired. Log in again to continue.')

  const fullName = String(formData.get('fullName') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const state = String(formData.get('state') ?? '').trim()
  const fieldErrors = validateProfileFields({ fullName, phone })
  if (!state) fieldErrors.state = 'Select your state.'
  else if (!isNigerianState(state)) fieldErrors.state = 'Select a state from the list.'

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  try {
    const [{ db, withDatabaseRetry }, { getCurrentProfile }, { stores }] = await Promise.all([
      import('@/src/db'),
      import('./session'),
      import('@/src/db/schema'),
    ])
    const profile = await getCurrentProfile()
    if (!profile) {
      const [store] = await withDatabaseRetry(() => db.select({ id: stores.id }).from(stores).limit(1))
      if (!store) return errorState('Database store is not initialized.')
      await withDatabaseRetry(() =>
        db
          .insert(profiles)
          .values({
            id: user.id,
            storeId: store.id,
            role: 'farmer',
            fullName,
            phone: phone || null,
            state,
            email: user.email ?? null,
            language: 'en',
          })
          .onConflictDoUpdate({
            target: profiles.id,
            set: { fullName, phone: phone || null, state },
          })
      )
    } else {
      await withDatabaseRetry(() =>
        db
          .update(profiles)
          .set({ fullName, phone: phone || null, state })
          .where(and(eq(profiles.id, user.id), eq(profiles.storeId, profile.store_id)))
      )
    }
  } catch (err) {
    console.error('[auth-action] saveProfileAction error:', err)
    return errorState('We could not save your profile. Check the database connection and try again.')
  }

  revalidatePath('/app', 'layout')
  revalidatePath('/complete-profile')
  return successState('Profile saved.')
}
