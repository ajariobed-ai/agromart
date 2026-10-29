'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import Logo from '@/components/Logo'
import { signOutAction } from '@/lib/auth/actions'
import { isActivePath, navigationForRole } from '@/lib/navigation'
import type { UserRole } from '@/lib/types/database'

type AppShellProps = {
  fullName: string
  email: string | null
  role: UserRole
  children: ReactNode
}

const roleLabel: Record<UserRole, string> = {
  farmer: 'Farmer',
  staff: 'Store staff',
  owner: 'Store owner',
}

export default function AppShell({
  fullName,
  email,
  role,
  children,
}: AppShellProps) {
  const pathname = usePathname()
  const items = navigationForRole(role)

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-700 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/app" className="flex shrink-0 items-center rounded-lg" aria-label="Argomart dashboard">
            <Logo compact />
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-sm font-semibold text-gray-900">{fullName}</p>
              <p className="truncate text-xs text-gray-500">{email ?? 'No email on file'}</p>
            </div>
            <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              {roleLabel[role]}
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="shrink-0 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
              >
                Log out
              </button>
            </form>
          </div>
        </div>

        <nav aria-label="Main navigation" className="border-t border-gray-100">
          <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 py-2 sm:px-4 lg:px-6">
            {items.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      active
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      <main id="app-main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Argomart</p>
          <p>Step 2 — accounts, roles and stock catalogue</p>
        </div>
      </footer>
    </div>
  )
}
