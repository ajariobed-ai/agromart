'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { isNigerianState } from '@/lib/nigeria-states'
import {
  validateLogin,
  validateProfileFields,
  validateSignup,
} from '@/lib/validation/auth'
import { errorState, successState, type FormState } from '@/lib/validation/form'
import { getCurrentUser } from './session'
import { safeNextPath } from './redirect'

function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0
}

function isSessionExpired(message: string): boolean {
  return /jwt|token.*expired|session.*(missing|expired)/i.test(message)
}

export async function signInAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const next = safeNextPath(String(formData.get('next') ?? ''))

  const fieldErrors = validateLogin({ email, password })
  if (hasErrors(fieldErrors)) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  if (!getSupabaseConfig()) {
    return errorState(
      'Sign-in is not connected yet. Add the Supabase environment variables to .env.local first.'
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    if (error.code === 'email_not_confirmed' || /email not confirmed/i.test(error.message)) {
      return errorState(
        'This email address has not been confirmed yet. Open the confirmation link we sent you, then try again.'
      )
    }

    if (error.code === 'over_request_rate_limit' || /rate limit/i.test(error.message)) {
      return errorState('Too many attempts. Wait a moment before trying again.')
    }

    // Deliberately generic: never reveal whether an address has an account.
    return errorState('Email or password is incorrect. Please try again.')
  }

  revalidatePath('/', 'layout')
  redirect(next)
}

export async function signUpAction(
  _prevState: FormState,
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
  if (hasErrors(fieldErrors)) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  if (!getSupabaseConfig()) {
    return errorState(
      'Accounts are not connected yet. Add the Supabase environment variables to .env.local first.'
    )
  }

  const headerList = await headers()
  const origin =
    headerList.get('origin') ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    'http://localhost:3000'

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.fullName,
        phone: input.phone,
        state: input.state,
      },
      emailRedirectTo: `${origin}/auth/callback?next=/app`,
    },
  })

  if (error) {
    if (error.code === 'weak_password' || /password should be/i.test(error.message)) {
      return errorState(
        'That password was rejected as too weak. Use at least 8 characters and avoid common words.',
        { password: 'Choose a stronger password.' }
      )
    }

    if (error.code === 'signup_disabled') {
      return errorState('New sign-ups are currently disabled. Please contact Argomart support.')
    }

    // Covers "already registered" without confirming whether the address exists.
    return errorState(
      'We could not create the account with those details. If you already have an account, try logging in instead.'
    )
  }

  if (!data.session) {
    return successState(
      'Check your email to confirm your account, then log in. If nothing arrives, check your spam folder or try signing in.'
    )
  }

  revalidatePath('/', 'layout')
  redirect('/app')
}

export async function signOutAction(): Promise<void> {
  if (getSupabaseConfig()) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function saveProfileAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await getCurrentUser()

  if (!user) {
    return errorState('Your session has expired. Log in again to continue.')
  }

  const fullName = String(formData.get('fullName') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const state = String(formData.get('state') ?? '').trim()

  const fieldErrors = validateProfileFields({ fullName, phone })

  if (state && !isNigerianState(state)) {
    fieldErrors.state = 'Select a state from the list.'
  }

  if (hasErrors(fieldErrors)) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  const supabase = await createClient()
  const { data: existing, error: readError } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle()

  if (readError) {
    if (isSessionExpired(readError.message)) {
      return errorState('Your session has expired. Log in again to continue.')
    }
    return errorState('We could not load your profile. Please try again.')
  }

  const payload = {
    full_name: fullName,
    phone: phone || null,
    state: state || null,
  }

  const { error } = existing
    ? await supabase.from('profiles').update(payload).eq('id', user.id)
    : await supabase.from('profiles').insert({ id: user.id, ...payload })

  if (error) {
    if (isSessionExpired(error.message)) {
      return errorState('Your session has expired. Log in again to continue.')
    }
    return errorState('We could not save your profile. Please try again.')
  }

  revalidatePath('/app', 'layout')
  revalidatePath('/complete-profile')

  return successState('Profile saved.')
}
