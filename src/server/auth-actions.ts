'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { errorState, successState, type FormState } from '@/lib/validation/form'
import { validateLogin, validateSignup } from '@/lib/validation/auth'
import { safeNextPath } from '@/lib/auth/redirect'
import { createFarmerProfileAfterSignup, getNeonAuth, isNeonAuthConfigured } from './auth'
import { cookies } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { PLANTING_TIPS_DISMISSED_COOKIE, PLANTING_TIPS_LOGIN_COOKIE } from '@/lib/planting-tips-session'

export async function signInMarketplaceUser(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const nextPath = safeNextPath(String(formData.get('next') ?? ''))
  const fieldErrors = validateLogin({ email, password })
  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }
  if (!isNeonAuthConfigured()) {
    return errorState('Neon Auth is not configured on this server. Add NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET to environment variables.')
  }

  const { error } = await getNeonAuth().signIn.email({ email, password })
  if (error) {
    console.error('[auth-action] signIn error:', error)
    if (/not verified|email.*confirm/i.test(error.message ?? '')) {
      return errorState('Confirm your email address before logging in.')
    }
    if (/origin|cors|network|fetch|connect/i.test(error.message ?? '')) {
      return errorState(`Authentication error: ${error.message}. Ensure your Vercel domain is added to Neon Auth allowed origins.`)
    }
    return errorState(error.message || 'Email or password is incorrect. Please try again.')
  }

  const cookieStore = await cookies()
  const cookieOptions = { path: '/', sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', httpOnly: true }
  cookieStore.set(PLANTING_TIPS_LOGIN_COOKIE, randomUUID(), cookieOptions)
  cookieStore.delete(PLANTING_TIPS_DISMISSED_COOKIE)

  revalidatePath('/', 'layout')
  redirect(nextPath)
}

/** Neon Auth signup and the application profile are created in server code. */
export async function signUpMarketplaceUser(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const input = {
    fullName: String(formData.get('fullName') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
    state: String(formData.get('state') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    password: String(formData.get('password') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  }
  const fieldErrors = validateSignup(input)
  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  if (!isNeonAuthConfigured()) {
    return errorState('Neon Auth is not configured. Add its server variables to .env.local.')
  }

  const { data, error } = await getNeonAuth().signUp.email({
    email: input.email,
    password: input.password,
    name: input.fullName,
  })
  if (error) return errorState(error.message || 'We could not create your account.')

  const authUser = data?.user
  if (!authUser?.id) {
    return errorState('Neon Auth created no user record. Please try again or contact support.')
  }

  try {
    const languageChoice = (await cookies()).get('agromart_lang')?.value
    await createFarmerProfileAfterSignup({
      id: authUser.id,
      email: input.email,
      fullName: input.fullName,
      phone: input.phone,
      state: input.state,
      language: languageChoice === 'pidgin' ? 'pcm' : 'en',
    })
  } catch {
    return errorState('Your Neon Auth account was created, but its marketplace profile could not be saved. Please try again later.')
  }

  return successState(
    'Account created. Check your email to confirm it, then log in.'
  )
}

export async function signOutMarketplaceUser(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(PLANTING_TIPS_LOGIN_COOKIE)
  cookieStore.delete(PLANTING_TIPS_DISMISSED_COOKIE)
  if (isNeonAuthConfigured()) await getNeonAuth().signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
