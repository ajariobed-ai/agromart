/**
 * Shared form state returned by Server Actions to `useActionState`.
 * `fieldErrors` is keyed by the HTML field name.
 */
export type FormState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fieldErrors?: Record<string, string>
}

export const idleFormState: FormState = { status: 'idle' }

export function errorState(
  message: string,
  fieldErrors?: Record<string, string>
): FormState {
  return { status: 'error', message, fieldErrors }
}

export function successState(message: string): FormState {
  return { status: 'success', message }
}

export function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0
}
