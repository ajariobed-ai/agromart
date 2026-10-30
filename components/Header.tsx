'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Logo from './Logo'
import { useLandingAuth } from '@/components/auth/LandingAuthProvider'
import { useLanguage } from '@/components/language/LanguageProvider'

export default function Header() {
  const { language, setLanguage } = useLanguage()
  const { openAuth } = useLandingAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const copy =
    language === 'pidgin'
      ? {
          groupLabel: 'Choose language',
          english: 'Read the page in English',
          pidgin: 'Read the page in Nigerian Pidgin',
          account: 'Log in / Join',
          home: 'Argomart home',
          how: 'How it works',
          benefits: 'Why Argomart',
          contact: 'Contact',
        }
      : {
          groupLabel: 'Language selection',
          english: 'Read the page in English',
          pidgin: 'Read the page in Nigerian Pidgin',
          account: 'Log in / Join',
          home: 'Argomart home',
          how: 'How it works',
          benefits: 'Why Argomart',
          contact: 'Contact',
        }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-white/10 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#083b2e]/98 text-white shadow-soft backdrop-blur-md'
          : 'bg-[#083b2e] text-white shadow-xs'
      }`}
    >
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo */}
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-lg transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-lime"
          aria-label={copy.home}
        >
          <Logo compact variant="light" />
        </Link>

        {/* Center/Right: Desktop Nav */}
        <div className="hidden items-center gap-8 md:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-6">
            <a
              href="#how-it-works"
              className="text-sm font-medium text-stone-200 transition hover:text-white"
            >
              {copy.how}
            </a>
            <a
              href="#benefits"
              className="text-sm font-medium text-stone-200 transition hover:text-white"
            >
              {copy.benefits}
            </a>
            <a
              href="#contact"
              className="text-sm font-medium text-stone-200 transition hover:text-white"
            >
              {copy.contact}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div
              className="flex items-center rounded-full bg-white/15 p-1 backdrop-blur-xs"
              role="group"
              aria-label={copy.groupLabel}
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                aria-label={copy.english}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  language === 'en'
                    ? 'bg-white text-[#083b2e] shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('pidgin')}
                aria-pressed={language === 'pidgin'}
                aria-label={copy.pidgin}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  language === 'pidgin'
                    ? 'bg-white text-[#083b2e] shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                Pidgin
              </button>
            </div>

            {/* Primary Highlighted CTA */}
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime px-5 text-xs font-bold uppercase tracking-wider text-[#083b2e] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#c9ea74] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:text-sm"
            >
              {copy.account}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger & Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <div
            className="flex items-center rounded-full bg-white/15 p-0.5"
            role="group"
            aria-label={copy.groupLabel}
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              aria-label={copy.english}
              className={`rounded-full px-2 py-1 text-xs font-semibold transition ${
                language === 'en'
                  ? 'bg-white text-[#083b2e]'
                  : 'text-stone-300'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('pidgin')}
              aria-pressed={language === 'pidgin'}
              aria-label={copy.pidgin}
              className={`rounded-full px-2 py-1 text-xs font-semibold transition ${
                language === 'pidgin'
                  ? 'bg-white text-[#083b2e]'
                  : 'text-stone-300'
              }`}
            >
              Pidgin
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#083b2e] px-4 pb-6 pt-2 text-white shadow-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-base font-medium text-stone-200 transition hover:bg-white/10 hover:text-white"
            >
              {copy.how}
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-base font-medium text-stone-200 transition hover:bg-white/10 hover:text-white"
            >
              {copy.benefits}
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-base font-medium text-stone-200 transition hover:bg-white/10 hover:text-white"
            >
              {copy.contact}
            </a>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openAuth('login')
                }}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lime px-5 text-sm font-bold uppercase tracking-wider text-[#083b2e] shadow-sm transition hover:bg-[#c9ea74]"
              >
                {copy.account}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
