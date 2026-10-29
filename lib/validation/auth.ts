import { isNigerianState } from '@/lib/nigeria-states'
import { hasErrors } from './form'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export type SignupInput = {
  fullName: string
  phone: string
  state: string
  email: string
  password: string
  confirmPassword: string
}

export type LoginInput = {
  email: string
  password: string
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Validates signup values on the client for fast feedback and again in the
 * Server Action, which is the authoritative check.
 */
export function validateSignup(input: SignupInput): Record<string, string> {
  const errors: Record<string, string> = {}
  const fullName = input.fullName.trim()
  const phone = input.phone.trim()
  const email = input.email.trim().toLowerCase()

  if (fullName.length < 2) {
    errors.fullName = 'Enter your full name.'
  } else if (fullName.length > 120) {
    errors.fullName = 'Keep your name under 120 characters.'
  }

  const phoneDigits = digitsOnly(phone)
  if (!phone) {
    errors.phone = 'Enter a phone number.'
  } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid phone number, including the country code if needed.'
  }

  if (!input.state) {
    errors.state = 'Select your state.'
  } else if (!isNigerianState(input.state)) {
    errors.state = 'Select a state from the list.'
  }

  if (!email) {
    errors.email =
      'An email address is required for the current sign-in method. Phone-number login needs extra SMS setup and is not available yet.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!input.password) {
    errors.password = 'Choose a password.'
  } else if (input.password.length < 8) {
    errors.password = 'Use at least 8 characters.'
  } else if (input.password.length > 72) {
    errors.password = 'Use 72 characters or fewer.'
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Repeat your password.'
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'The two passwords do not match.'
  }

  return errors
}

export function validateLogin(input: LoginInput): Record<string, string> {
  const errors: Record<string, string> = {}
  const email = input.email.trim().toLowerCase()

  if (!email) {
    errors.email = 'Enter your email address.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!input.password) {
    errors.password = 'Enter your password.'
  }

  return errors
}

export function validateProfileFields(input: {
  fullName: string
  phone?: string
}): Record<string, string> {
  const errors: Record<string, string> = {}
  const fullName = input.fullName.trim()
  const phone = (input.phone ?? '').trim()

  if (fullName.length < 2) {
    errors.fullName = 'Enter your full name.'
  } else if (fullName.length > 120) {
    errors.fullName = 'Keep your name under 120 characters.'
  }

  if (phone && (digitsOnly(phone).length < 7 || digitsOnly(phone).length > 15)) {
    errors.phone = 'Enter a valid phone number, including the country code if needed.'
  }

  return errors
}

export { hasErrors }
