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
    heading: 'A closer connection from farm to table',
    subtitle:
      'A shared place for buyers to discover produce and farmers to reach new customers.',
    items: [
      {
        title: 'Discover what is in season',
        description:
          'Browse produce listings from farmers and see the quantity and price they have shared.',
      },
      {
        title: 'Know the details upfront',
        description:
          'Each listing includes a location, quantity and price to help you decide what fits your needs.',
      },
      {
        title: 'Share your harvest',
        description:
          'Farmers can publish what is ready and make changes as their available quantity shifts.',
      },
      {
        title: 'Grow beyond the farm gate',
        description:
          'Put your produce in front of more buyers with a simple online listing.',
      },
    ] as BenefitCopy[],
    note:
      'Argomart is an early marketplace build. Payment and checkout features are not available yet.',
  },
  pidgin: {
    label: 'Wetin you gain',
    heading: 'Bring farm and market closer',
    subtitle:
      'One place where buyers fit find produce and farmers fit reach new customers.',
    items: [
      {
        title: 'Find wetin season bring',
        description:
          'Browse farmer listings and see quantity and price wey dem share.',
      },
      {
        title: 'Know the details first',
        description:
          'Each listing show location, quantity and price to help you choose wetin fit you.',
      },
      {
        title: 'Share your harvest',
        description:
          'Farmers fit post wetin ready and update am as quantity dey change.',
      },
      {
        title: 'Grow past farm gate',
        description:
          'Show your produce to more buyers with one simple online listing.',
      },
    ] as BenefitCopy[],
    note:
      'Argomart still dey early stage. Payment and checkout no dey ready yet.',
  },
} as const

export default function Benefits() {
  const { language } = useLanguage()
  const text = copy[language]

  return (
    <section id="benefits" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            {text.label}
          </h2>
          <p className="mt-3 font-editorial text-4xl font-light tracking-tight text-gray-900 sm:text-5xl">
            {text.heading}
          </p>
          <p className="mt-4 text-lg text-gray-600">{text.subtitle}</p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {text.items.map((benefit, index) => (
            <li
              key={benefit.title}
              className="flex h-full flex-col rounded-[18px] bg-[#F6F5EF] p-6 shadow-[0_10px_35px_rgba(15,79,62,0.06)] sm:p-7"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B8D2EC]/55 text-brand-700">
                {icons[index]}
              </span>
              <h3 className="mt-5 text-base font-semibold text-gray-900">{benefit.title}</h3>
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
