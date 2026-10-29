import type { ReactNode } from 'react'

export const labelClass = 'block text-sm font-semibold text-gray-900'

export const inputClass = (invalid = false): string =>
  `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 shadow-sm transition placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    invalid
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
      : 'border-gray-300 focus:border-brand-600 focus:ring-brand-600'
  }`

export const errorTextClass = 'mt-2 text-sm font-medium text-red-700'
export const hintTextClass = 'mt-2 text-xs text-gray-500'

export function RequiredMark() {
  return (
    <>
      <span className="text-red-600" aria-hidden="true">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  )
}

type FieldProps = {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
}

/**
 * Consistent label + control + message layout. Controls pass their own
 * aria-describedby so screen readers announce either the hint or the error.
 */
export default function Field({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label} {required && <RequiredMark />}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className={errorTextClass} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={hintTextClass}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
