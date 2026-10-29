'use client'

import type { ReactNode } from 'react'
import { useLanguage } from '@/components/language/LanguageProvider'

type BenefitCopy = {
  title: string
  description: string
}

const icons: ReactNode[] = [
  <svg
    key="availability"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M3 13l2-6h14l2 6" />
    <path d="M3 13h18v5a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-5z" />
  </svg>,
  <svg
    key="reserve"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <rect x="4" y="10" width="16" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 118 0v3" />
  </svg>,
  <svg
    key="produce"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="6" />
    <path d="M20 20l-4.2-4.2" />
  </svg>,
  <svg
    key="route"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M4 18V9M10 18V5M16 18v-6M22 18H2" />
  </svg>,
]

const copy = {
  en: {
    label: 'Benefits',
    heading: 'Less guesswork for everyone in the chain',
    subtitle:
      'Store stock is live today; pickup reservations and farmer produce are being built.',
    items: [
      {
        title: 'Check availability before travelling',
        description:
          'See what a store lists as available first, so a long trip is not wasted on an item that has run out.',
      },
      {
        title: 'Reserve items for pickup',
        description:
          'Ask a store to hold the items you need for 24 hours, with a deposit that is deducted from the price on collection.',
      },
      {
        title: 'Discover produce from farmers',
        description:
          'Find produce that farmers have listed for sale, instead of relying only on what happens to be at a nearby market.',
      },
      {
        title: 'Give farmers another way to reach buyers',
        description:
          'Produce listings give farmers a second route to buyers beyond farm-gate sales and local middlemen.',
      },
    ] as BenefitCopy[],
    note:
      'Browse live stock from your dashboard today. Reservation holds, deposits and produce listings are planned for later steps.',
  },
  pidgin: {
    label: 'Wetin you gain',
    heading: 'Less guesswork for everybody',
    subtitle:
      'Store stock dey live today; pickup reservation and farmer produce dey build.',
    items: [
      {
        title: 'Check wetin dey before you travel',
        description:
          'See wetin store talk say e get first, so long trip no go waste on item wey don finish.',
      },
      {
        title: 'Reserve items for pickup',
        description:
          'Ask store to hold wetin you need for 24 hours, with deposit wey dem go remove from the price when you collect.',
      },
      {
        title: 'Find produce from farmers',
        description:
          'Find produce wey farmers list for sale, instead of relying only on wetin dey nearby market.',
      },
      {
        title: 'Give farmers another way to reach buyers',
        description:
          'Produce listing give farmers second route to buyers beyond farm-gate sales and local middlemen.',
      },
    ] as BenefitCopy[],
    note:
      'Browse live stock from your dashboard today. Reservation hold, deposit and produce listing na for later steps.',
  },
} as const

export default function Benefits() {
  const { language } = useLanguage()
  const text = copy[language]

  return (
    <section id="benefits" className="scroll-mt-20 bg-gray-50 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            {text.label}
          </h2>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {text.heading}
          </p>
          <p className="mt-4 text-lg text-gray-600">{text.subtitle}</p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {text.items.map((benefit, index) => (
            <li
              key={benefit.title}
              className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                {icons[index]}
              </span>
              <h3 className="mt-5 text-base font-bold text-gray-900">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {benefit.description}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-gray-500">{text.note}</p>
      </div>
    </section>
  )
}
