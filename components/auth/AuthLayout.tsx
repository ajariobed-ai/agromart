import Link from 'next/link'
import type { ReactNode } from 'react'
import Logo from '@/components/Logo'

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center rounded-lg" aria-label="Argomart home">
            <Logo compact />
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-gray-600 transition hover:text-brand-700"
          >
            Back to home
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-16">
        <div className="hidden lg:block">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Know what&apos;s in stock before you travel.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-gray-600">
            Argomart lets farmers check agricultural store stock, reserve items for
            pickup, and find produce listed by other farmers.
          </p>

          <ul className="mt-8 space-y-4">
            {[
              'One account for store stock and your profile.',
              'Store staff manage their own inventory.',
              'Built for low-cost phones and slow connections.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 011.414-1.414L8.5 12.086l6.793-6.793a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-semibold text-gray-900">Not built yet</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              Reservations, deposits, produce checkout and SMS sign-in arrive in later
              steps. This screen only creates an account and profile.
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-4 text-center text-xs text-gray-500">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
