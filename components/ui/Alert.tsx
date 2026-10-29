import type { ReactNode } from 'react'

type AlertProps = {
  variant?: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
  className?: string
}

const styles = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-brand-200 bg-brand-50 text-brand-800',
  info: 'border-blue-200 bg-blue-50 text-blue-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
}

export default function Alert({
  variant = 'info',
  children,
  className = '',
}: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${styles[variant]} ${className}`}
    >
      {children}
    </div>
  )
}
