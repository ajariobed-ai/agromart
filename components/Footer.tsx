'use client'

import { useState } from 'react'
import Link from 'next/link'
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
    modalDescription: (page: LegalPage) =>
      `This ${page.toLowerCase()} never write yet. Na placeholder link; final document go publish before reservation, deposit or payment start.`,
  },
} as const

export default function Footer() {
  const { language } = useLanguage()
  const { openAuth } = useLandingAuth()
  const [legalPage, setLegalPage] = useState<LegalPage | null>(null)
  const text = copy[language]

  return (
    <>
      <footer className="bg-brand-800 text-white/75 [&_a:hover]:text-white [&_a]:text-white/75 [&_button:hover]:text-white [&_button]:text-white/75 [&_h2]:text-white [&_p]:text-white/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <Logo className="[&>span:first-child]:bg-white/15 [&>span:first-child]:text-white [&>span:last-child>span:first-child]:text-white [&>span:last-child>span:last-child]:text-white/65" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500">
                {text.description}
              </p>
            </div>

            <nav aria-label={text.navigation}>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                {text.explore}
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a href="#top" className="transition hover:text-brand-700">
                    {text.home}
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-brand-700">
                    {text.howItWorks}
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="transition hover:text-brand-700">
                    {text.benefits}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-brand-700">
                    {text.faq}
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition hover:text-brand-700">
                    {text.contact}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openAuth('login')}
                    className="inline-flex min-h-12 items-center transition hover:text-brand-700"
                  >
                    {text.account}
                  </button>
                </li>
              </ul>
            </nav>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                {text.comingLater}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-gray-500">
                <li>{text.reservations}</li>
                <li>{text.deposits}</li>
                <li>{text.produce}</li>
                <li>{text.sms}</li>
                <li>
                  <a href="#contact" className="text-gray-600 transition hover:text-brand-700">
                    {text.partnerships}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                {text.legal}
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                {legalPages.map((page) => (
                  <li key={page}>
                    <button
                      type="button"
                      onClick={() => setLegalPage(page)}
                      className="text-left transition hover:text-brand-700"
                    >
                      {page}
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                        {text.placeholder}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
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
