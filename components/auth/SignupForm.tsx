'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import Alert from '@/components/ui/Alert'
import Field, { inputClass, labelClass } from '@/components/ui/Field'
import SubmitButton from '@/components/ui/SubmitButton'
import { signUpMarketplaceUser } from '@/src/server/auth-actions'
import { NIGERIAN_STATES } from '@/lib/nigeria-states'
import { validateSignup } from '@/lib/validation/auth'
import { idleFormState } from '@/lib/validation/form'

const initialValues = {
  fullName: '',
  phone: '',
  state: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function SignupForm({
  onLoginRequest,
}: {
  onLoginRequest?: () => void
}) {
  const [state, formAction] = useActionState(signUpMarketplaceUser, idleFormState)
  const [values, setValues] = useState(initialValues)
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const errors = Object.keys(clientErrors).length > 0 ? clientErrors : state.fieldErrors ?? {}

  const update = (field: keyof typeof initialValues) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = validateSignup(values)
    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setClientErrors(nextErrors)
      return
    }
    setClientErrors({})
  }

  if (state.status === 'success') {
    return (
      <div className="space-y-5">
        <Alert variant="success">{state.message}</Alert>
        <p className="text-sm text-gray-600">
          Already confirmed?{' '}
          {onLoginRequest ? (
            <button type="button" onClick={onLoginRequest} className="min-h-12 px-1 font-semibold text-brand-700 underline-offset-2 hover:underline">
              Log in
            </button>
          ) : (
            <Link href="/login" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
              Log in
            </Link>
          )}
          .
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-5">
      {state.status === 'error' && state.message && (
        <Alert variant="error">{state.message}</Alert>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id="fullName" label="Full name" required error={errors.fullName}>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={update('fullName')}
              aria-required="true"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              className={inputClass(Boolean(errors.fullName))}
              placeholder="e.g. Amina Bello"
            />
          </Field>
        </div>

        <Field id="phone" label="Phone number" required error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={update('phone')}
            aria-required="true"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className={inputClass(Boolean(errors.phone))}
            placeholder="e.g. 0803 123 4567"
          />
        </Field>

        <div>
          <label htmlFor="state" className={labelClass}>
            State <span className="text-red-600" aria-hidden="true">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <select
            id="state"
            name="state"
            value={values.state}
            onChange={update('state')}
            aria-required="true"
            aria-invalid={Boolean(errors.state)}
            aria-describedby={errors.state ? 'state-error' : undefined}
            className={inputClass(Boolean(errors.state))}
          >
            <option value="">Select your state</option>
            {NIGERIAN_STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          {errors.state && (
            <p id="state-error" role="alert" className="mt-2 text-sm font-medium text-red-700">
              {errors.state}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <Field
            id="email"
            label="Email address"
            required
            hint="Email and password is the only sign-in method available today."
            error={errors.email}
          >
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={update('email')}
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : 'email-hint'}
              className={inputClass(Boolean(errors.email))}
              placeholder="you@example.com"
            />
          </Field>
        </div>

        <Field id="password" label="Password" required hint="At least 8 characters." error={errors.password}>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={update('password')}
            aria-required="true"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : 'password-hint'}
            className={inputClass(Boolean(errors.password))}
          />
        </Field>

        <Field id="confirmPassword" label="Confirm password" required error={errors.confirmPassword}>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={update('confirmPassword')}
            aria-required="true"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
            className={inputClass(Boolean(errors.confirmPassword))}
          />
        </Field>
      </div>

      <Alert variant="info">
        Phone-number / SMS sign-in is not available yet. Without an email address an
        account cannot be created today; the phone number you enter is saved on your
        profile for later.
      </Alert>

      <SubmitButton pendingText="Creating account…" className="w-full">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        {onLoginRequest ? (
          <button type="button" onClick={onLoginRequest} className="min-h-12 px-1 font-semibold text-brand-700 underline-offset-2 hover:underline">
            Log in
          </button>
        ) : (
          <Link href="/login" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
            Log in
          </Link>
        )}
      </p>
    </form>
  )
}
