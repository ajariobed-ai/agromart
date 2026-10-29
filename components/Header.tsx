'use client'

import Link from 'next/link'
import Logo from './Logo'
import { useLanguage } from '@/components/language/LanguageProvider'

/**
 * Sticky site header. The language switch changes the landing-page copy and
 * stores the choice in a cookie; the account button opens the real auth flow.
 */
export default function Header() {
  const { language, setLanguage } = useLanguage()

  const copy =
    language === 'pidgin'
      ? {
          groupLabel: 'Choose language',
          english: 'Read the page in English',
          pidgin: 'Read the page in Nigerian Pidgin',
          account: 'Log in / Make account',
          home: 'Argomart home',
        }
      : {
          groupLabel: 'Language selection',
          english: 'Read the page in English',
          pidgin: 'Read the page in Nigerian Pidgin',
          account: 'Log in / Sign up',
          home: 'Argomart home',
        }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-3 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-lg"
          aria-label={copy.home}
        >
          <Logo compact />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="flex items-center rounded-lg bg-gray-100 p-1 text-[10px] font-semibold text-gray-600 sm:text-xs"
            role="group"
            aria-label={copy.groupLabel}
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              aria-label={copy.english}
              className={`rounded-md px-1.5 py-1 transition sm:px-2.5 ${
                language === 'en'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'hover:text-gray-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('pidgin')}
              aria-pressed={language === 'pidgin'}
              aria-label={copy.pidgin}
              className={`rounded-md px-1.5 py-1 transition sm:px-2.5 ${
                language === 'pidgin'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'hover:text-gray-900'
              }`}
            >
              Pidgin
            </button>
          </div>

          <Link
            href="/login"
            className="whitespace-nowrap rounded-xl bg-brand-600 px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:px-4 sm:text-sm"
          >
            {copy.account}
          </Link>
        </div>
      </div>
    </header>
  )
}
