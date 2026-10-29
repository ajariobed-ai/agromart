'use client'

import Link from 'next/link'
import Logo from './Logo'
import { useLandingAuth } from '@/components/auth/LandingAuthProvider'
import { useLanguage } from '@/components/language/LanguageProvider'

export default function Header() {
  const { language, setLanguage } = useLanguage()
  const { openAuth } = useLandingAuth()
  const copy =
    language === 'pidgin'
      ? { groupLabel: 'Choose language', english: 'Read the page in English', pidgin: 'Read the page in Nigerian Pidgin', account: 'Log in / Join', home: 'Argomart home', how: 'How it works', benefits: 'Why Argomart', contact: 'Contact' }
      : { groupLabel: 'Language selection', english: 'Read the page in English', pidgin: 'Read the page in Nigerian Pidgin', account: 'Log in / Join', home: 'Argomart home', how: 'How it works', benefits: 'Why Argomart', contact: 'Contact' }

  return (
    <header className="absolute inset-x-0 top-0 z-40 w-full text-white">
      <div className="mx-auto grid min-h-[76px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:min-h-[88px] sm:px-8 lg:px-12">
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <a href="#how-it-works" className="inline-flex min-h-12 items-center rounded-full px-3 text-sm font-medium text-white/85 transition hover:text-white">{copy.how}</a>
          <a href="#benefits" className="inline-flex min-h-12 items-center rounded-full px-3 text-sm font-medium text-white/85 transition hover:text-white">{copy.benefits}</a>
          <a href="#contact" className="inline-flex min-h-12 items-center rounded-full px-3 text-sm font-medium text-white/85 transition hover:text-white">{copy.contact}</a>
        </nav>
        <Link
          href="/"
          className="col-start-2 row-start-1 inline-flex min-h-12 items-center justify-center rounded-lg"
          aria-label={copy.home}
        >
          <Logo compact className="[&>span:first-child]:bg-white/15 [&>span:first-child]:text-white [&>span:last-child>span:first-child]:text-white" />
        </Link>

        <div className="col-start-3 row-start-1 flex items-center justify-self-end gap-2 sm:gap-3">
          <div className="flex items-center gap-1" role="group" aria-label={copy.groupLabel}>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              aria-label={copy.english}
              className="min-h-12 min-w-12 rounded-full px-2 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white aria-pressed:text-white"
            >EN</button>
            <button
              type="button"
              onClick={() => setLanguage('pidgin')}
              aria-pressed={language === 'pidgin'}
              aria-label={copy.pidgin}
              className="min-h-12 rounded-full px-3 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white aria-pressed:text-white"
            >Pidgin</button>
          </div>
          <button
            type="button"
            onClick={() => openAuth('login')}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-xs font-semibold uppercase tracking-wide text-[#0F4F3E] transition hover:bg-[#F6F5EF] sm:px-6 sm:text-sm"
          >
            {copy.account}
          </button>
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex justify-center gap-1 px-3 pb-2 md:hidden">
        <a href="#how-it-works" className="inline-flex min-h-12 items-center rounded-full px-3 text-xs font-medium text-white/90">{copy.how}</a>
        <a href="#benefits" className="inline-flex min-h-12 items-center rounded-full px-3 text-xs font-medium text-white/90">{copy.benefits}</a>
        <a href="#contact" className="inline-flex min-h-12 items-center rounded-full px-3 text-xs font-medium text-white/90">{copy.contact}</a>
      </nav>
    </header>
  )
}
