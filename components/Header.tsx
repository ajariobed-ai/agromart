'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Logo from './Logo'
import Modal from './Modal'

/**
 * Sticky site header.
 *
 * The account button now opens the real login screen. The language switch is
 * still an interface placeholder: only English copy exists, so it opens a
 * clearly-labelled notice rather than pretending a translation exists.
 */
export default function Header() {
  const [lang, setLang] = useState<'en' | 'pidgin'>('en')
  const [notice, setNotice] = useState<'language' | null>(null)

  const languageLabel = lang === 'en' ? 'English' : 'Nigerian Pidgin'

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-3 sm:flex-nowrap sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center rounded-lg"
            aria-label="Argomart home"
          >
            <Logo compact />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* English / Pidgin switch — interface placeholder */}
            <div
              className="flex items-center rounded-lg bg-gray-100 p-1 text-[10px] font-semibold text-gray-600 sm:text-xs"
              role="group"
              aria-label="Language selection"
            >
              <button
                type="button"
                onClick={() => {
                  setLang('en')
                  setNotice('language')
                }}
                aria-pressed={lang === 'en'}
                className={`rounded-md px-1.5 py-1 transition sm:px-2.5 ${
                  lang === 'en' ? 'bg-white text-gray-900 shadow-sm' : 'hover:text-gray-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('pidgin')
                  setNotice('language')
                }}
                aria-pressed={lang === 'pidgin'}
                className={`rounded-md px-1.5 py-1 transition sm:px-2.5 ${
                  lang === 'pidgin' ? 'bg-white text-gray-900 shadow-sm' : 'hover:text-gray-900'
                }`}
              >
                Pidgin
              </button>
            </div>

            <Link
              href="/login"
              className="whitespace-nowrap rounded-xl bg-brand-600 px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:px-4 sm:text-sm"
            >
              Log in / Sign up
            </Link>
          </div>
        </div>
      </header>

      {notice === 'language' && (
        <Modal
          title={`${languageLabel} selected`}
          badge="Placeholder"
          description="Only English interface copy exists today. The English/Pidgin switch is a visual placeholder; full translations are not implemented yet."
          onClose={() => setNotice(null)}
        />
      )}
    </>
  )
}
