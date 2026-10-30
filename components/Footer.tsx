'use client'

import { useState } from 'react'
import Logo from './Logo'
import Modal from './Modal'
import { useLanguage } from '@/components/language/LanguageProvider'
import { useLandingAuth } from '@/components/auth/LandingAuthProvider'

type LegalPage = 'Privacy Policy' | 'Terms of Service' | 'Reservation Policy'

const legalPages: LegalPage[] = [
  'Privacy Policy',
  'Terms of Service',
  'Reservation Policy',
]

const copy = {
  en: {
    description:
      'A produce marketplace connecting farmers and buyers in Nigeria.',
    navigation: 'Footer navigation',
    explore: 'Explore',
    home: 'Home',
    howItWorks: 'How it works',
    benefits: 'Benefits',
    faq: 'FAQ',
    contact: 'Contact',
    account: 'Log in / create account',
    comingLater: 'In progress',
    reservations: 'Pickup reservations',
    deposits: 'Deposits and payments',
    produce: 'Online checkout',
    sms: 'SMS / phone sign-in',
    partnerships: 'Store partnerships',
    legal: 'Legal',
    placeholder: 'Placeholder',
    rights: 'All rights reserved.',
    step: 'Fresh produce, closer to home.',
    newsletterHeading: 'Stay updated with harvest arrivals',
    newsletterSub:
      'Get notified when new seasonal produce and verified farmer listings go live in your state.',
    emailPlaceholder: 'Enter your email address',
    subscribe: 'Subscribe',
    newsletterThanks: 'Thank you for your interest! Newsletter service is coming soon.',
    modalDescription: (page: LegalPage) =>
      `This ${page.toLowerCase()} has not been written yet. It is a placeholder link; the final document will be published before reservations, deposits or payments are introduced.`,
  },
  pidgin: {
    description:
      'Produce marketplace wey join farmers and buyers for Nigeria.',
    navigation: 'Footer links',
    explore: 'Explore',
    home: 'Home',
    howItWorks: 'How e work',
    benefits: 'Wetin you gain',
    faq: 'FAQ',
    contact: 'Contact',
    account: 'Log in / make account',
    comingLater: 'Dey come',
    reservations: 'Pickup reservation',
    deposits: 'Deposit and payment',
    produce: 'Online checkout',
    sms: 'SMS / phone sign-in',
    partnerships: 'Store partnership',
    legal: 'Legal',
    placeholder: 'Never write',
    rights: 'All rights reserved.',
    step: 'Fresh produce, closer to home.',
    newsletterHeading: 'Get update when new harvest land',
    newsletterSub:
      'Make we ping you when fresh produce and new farmer listings enter market for your state.',
    emailPlaceholder: 'Put your email here',
    subscribe: 'Subscribe',
    newsletterThanks: 'Thank you! Newsletter service dey come soon.',
    modalDescription: (page: LegalPage) =>
      `This ${page.toLowerCase()} never write yet. Na placeholder link; final document go publish before reservation, deposit or payment start.`,
  },
} as const

export default function Footer() {
  const { language } = useLanguage()
  const { openAuth } = useLandingAuth()
  const [legalPage, setLegalPage] = useState<LegalPage | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterSent, setNewsletterSent] = useState(false)
  const text = copy[language]

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return

    // TODO: connect newsletter subscription handler to backend service / mailing list
    setNewsletterSent(true)
  }

  return (
    <>
      <footer className="border-t border-[#0f4f3e] bg-[#083b2e] text-stone-300">
        {/* Newsletter strip */}
        <div className="border-b border-white/10 py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-white/5 p-6 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h3 className="font-editorial text-2xl font-light text-white sm:text-3xl">
                  {text.newsletterHeading}
                </h3>
                <p className="mt-2 text-sm text-stone-300 sm:text-base">
                  {text.newsletterSub}
                </p>
              </div>

              <div className="w-full lg:w-auto">
                {newsletterSent ? (
                  <p className="rounded-full bg-brand-600/40 px-6 py-3 text-sm font-semibold text-lime">
                    {text.newsletterThanks}
                  </p>
                ) : (
                  <form
                    onSubmit={handleNewsletterSubmit}
                    className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={text.emailPlaceholder}
                      className="min-h-12 w-full rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white placeholder:text-stone-400 focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime sm:w-80"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-12 items-center justify-center rounded-full bg-lime px-6 text-sm font-bold uppercase tracking-wider text-[#083b2e] shadow-sm transition hover:bg-[#c9ea74]"
                    >
                      {text.subscribe}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Directory */}
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Logo className="[&>span:first-child]:bg-white/15 [&>span:first-child]:text-white [&>span:last-child>span:first-child]:text-white [&>span:last-child>span:last-child]:text-stone-300" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-300">
                {text.description}
              </p>
              <div className="mt-6 flex items-center gap-3">
                {/* Social icons */}
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 hover:text-white"
                  aria-label="Argomart on X"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 hover:text-white"
                  aria-label="Argomart on Facebook"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 hover:text-white"
                  aria-label="Argomart on LinkedIn"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Explore column */}
            <nav aria-label={text.navigation}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                {text.explore}
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a href="#top" className="transition hover:text-white">
                    {text.home}
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-white">
                    {text.howItWorks}
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="transition hover:text-white">
                    {text.benefits}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-white">
                    {text.faq}
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition hover:text-white">
                    {text.contact}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openAuth('login')}
                    className="inline-flex items-center transition hover:text-white"
                  >
                    {text.account}
                  </button>
                </li>
              </ul>
            </nav>

            {/* Coming Later column */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                {text.comingLater}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-stone-400">
                <li>{text.reservations}</li>
                <li>{text.deposits}</li>
                <li>{text.produce}</li>
                <li>{text.sms}</li>
                <li>
                  <a href="#contact" className="text-stone-300 transition hover:text-white">
                    {text.partnerships}
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal column */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                {text.legal}
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                {legalPages.map((page) => (
                  <li key={page}>
                    <button
                      type="button"
                      onClick={() => setLegalPage(page)}
                      className="text-left transition hover:text-white"
                    >
                      {page}
                      <span className="ml-2 rounded bg-amber-900/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                        {text.placeholder}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} Argomart. {text.rights}
            </p>
            <p>{text.step}</p>
          </div>
        </div>
      </footer>

      {legalPage && (
        <Modal
          title={legalPage}
          badge={text.placeholder}
          description={text.modalDescription(legalPage)}
          onClose={() => setLegalPage(null)}
        />
      )}
    </>
  )
}
