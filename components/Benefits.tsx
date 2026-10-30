'use client'

import type { ReactNode } from 'react'
import { useLanguage } from '@/components/language/LanguageProvider'
import Reveal from './landing/Reveal'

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
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700 sm:text-sm">
              {text.label}
            </h2>
            <p className="mt-3 font-editorial text-3xl font-light tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
              {text.heading}
            </p>
            <p className="mt-4 text-base text-gray-600 sm:text-lg">{text.subtitle}</p>
          </div>
        </Reveal>

        {/* Pillar Grid: 4 equal cards with hover lift */}
        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {text.items.map((benefit, index) => (
            <li key={benefit.title} className="h-full">
              <Reveal delayMs={index * 100} className="h-full">
                <div className="group flex h-full flex-col rounded-2xl border border-stone-200/80 bg-canvas p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:bg-white hover:shadow-elevated sm:p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#0f4f3e] shadow-xs transition-colors duration-200 group-hover:bg-[#bad2c9]/60">
                    {icons[index]}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-gray-900">{benefit.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-600">
                    {benefit.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal delayMs={300}>
          <div className="mx-auto mt-12 max-w-md rounded-full bg-stone-100 px-4 py-2 text-center text-xs text-stone-500">
            {text.note}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
