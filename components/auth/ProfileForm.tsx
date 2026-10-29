'use client'

import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'
import Alert from '@/components/ui/Alert'
import Field, { inputClass, labelClass } from '@/components/ui/Field'
import SubmitButton from '@/components/ui/SubmitButton'
import { saveProfileAction } from '@/lib/auth/actions'
import { NIGERIAN_STATES } from '@/lib/nigeria-states'
import { validateProfileFields } from '@/lib/validation/auth'
import { idleFormState } from '@/lib/validation/form'

type ProfileFormProps = {
  mode: 'complete' | 'edit'
  initialFullName: string
  initialPhone: string
  initialState: string
}

export default function ProfileForm({
  mode,
  initialFullName,
  initialPhone,
  initialState,
}: ProfileFormProps) {
  const router = useRouter()
  const [state, formAction] = useActionState(saveProfileAction, idleFormState)
  const [values, setValues] = useState({
    fullName: initialFullName,
    phone: initialPhone,
    state: initialState,
  })
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const errors = Object.keys(clientErrors).length > 0 ? clientErrors : state.fieldErrors ?? {}

  useEffect(() => {
    if (state.status === 'success' && mode === 'complete') {
      router.replace('/app')
      router.refresh()
    }
  }, [state.status, mode, router])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = validateProfileFields(values)
    if (values.state && !(NIGERIAN_STATES as readonly string[]).includes(values.state)) {
      nextErrors.state = 'Select a state from the list.'
    }
    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setClientErrors(nextErrors)
      return
    }
    setClientErrors({})
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-5">
      {state.status === 'error' && state.message && (
        <Alert variant="error">{state.message}</Alert>
      )}
      {state.status === 'success' && mode === 'edit' && state.message && (
        <Alert variant="success">{state.message}</Alert>
      )}

      <Field id="fullName" label="Full name" required error={errors.fullName}>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          value={values.fullName}
          onChange={(event) => setValues((v) => ({ ...v, fullName: event.target.value }))}
          aria-required="true"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          className={inputClass(Boolean(errors.fullName))}
        />
      </Field>

      <Field
        id="phone"
        label="Phone number"
        hint="Used for pickup contact once reservations are available."
        error={errors.phone}
      >
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(event) => setValues((v) => ({ ...v, phone: event.target.value }))}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
          className={inputClass(Boolean(errors.phone))}
        />
      </Field>

      <div>
        <label htmlFor="state" className={labelClass}>
          State
        </label>
        <select
          id="state"
          name="state"
          value={values.state}
          onChange={(event) => setValues((v) => ({ ...v, state: event.target.value }))}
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

      <SubmitButton pendingText="Saving…">
        {mode === 'complete' ? 'Finish setup' : 'Save changes'}
      </SubmitButton>
    </form>
  )
}
