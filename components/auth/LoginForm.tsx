'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import Alert from '@/components/ui/Alert'
import Field, { inputClass } from '@/components/ui/Field'
import SubmitButton from '@/components/ui/SubmitButton'
import { signInMarketplaceUser } from '@/src/server/auth-actions'
import { validateLogin } from '@/lib/validation/auth'
import { idleFormState } from '@/lib/validation/form'

type LoginFormProps = {
  nextPath: string
  notice?: string
  onSignupRequest?: () => void
}

export default function LoginForm({ nextPath, notice, onSignupRequest }: LoginFormProps) {
  const [state, formAction] = useActionState(signInMarketplaceUser, idleFormState)
  const [values, setValues] = useState({ email: '', password: '' })
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const errors = Object.keys(clientErrors).length > 0 ? clientErrors : state.fieldErrors ?? {}

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = validateLogin(values)
    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setClientErrors(nextErrors)
      return
    }
    setClientErrors({})
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-5">
      <input type="hidden" name="next" value={nextPath} />

      {notice && <Alert variant="info">{notice}</Alert>}

      {state.status === 'error' && state.message && (
        <Alert variant="error">{state.message}</Alert>
      )}

      <Field id="email" label="Email address" required error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
          aria-required="true"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={inputClass(Boolean(errors.email))}
          placeholder="you@example.com"
        />
      </Field>

      <Field id="password" label="Password" required error={errors.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
          aria-required="true"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          className={inputClass(Boolean(errors.password))}
        />
      </Field>

      <SubmitButton pendingText="Signing in…" className="w-full">
        Log in
      </SubmitButton>

      <p className="text-center text-sm text-gray-600">
        New to Argomart?{' '}
        {onSignupRequest ? (
          <button type="button" onClick={onSignupRequest} className="min-h-12 px-1 font-semibold text-brand-700 underline-offset-2 hover:underline">
            Create an account
          </button>
        ) : (
          <Link href="/signup" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
            Create an account
          </Link>
        )}
      </p>
    </form>
  )
}
