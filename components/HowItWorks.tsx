'use client'

import type { ReactNode } from 'react'
import { useLanguage } from '@/components/language/LanguageProvider'

type StepCopy = {
  number: string
  title: string
  description: string
}

const icons: ReactNode[] = [
  <svg
    key="stock"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
    <path d="M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
    <path d="M9 13h6M9 17h4" />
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
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4l3 2" />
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
    <path d="M12 20v-7" />
    <path d="M9 11c-2.8 0-5-2-5-4.6C6.8 6.4 9 8.4 9 11Z" />
    <path d="M15 11c2.8 0 5-2 5-4.6C17.2 6.4 15 8.4 15 11Z" />
    <path d="M12 13c0-3.3 1.8-6 4-6-3.3-1-4 3-4 6Z" />
  </svg>,
]

const copy = {
  en: {
    label: 'How it works',
    heading: 'Three steps, no wasted trips',
    subtitle:
      'Argomart is being built so farmers and buyers can plan around real store availability instead of guesswork.',
    steps: [
      {
        number: '1',
        title: 'Check stock',
        description:
          'See what a partner store currently lists as available before you spend money on transport.',
      },
      {
        number: '2',
        title: 'Reserve items',
        description:
          'Put a 24-hour hold on what you need so it is set aside for collection at the store.',
      },
      {
        number: '3',
        title: 'Discover or sell produce',
        description:
          'Buyers find produce listed by farmers, and farmers get another route to reach buyers.',
      },
    ] as StepCopy[],
    note:
      'Stock browsing is live for registered users. Pickup reservations and produce listings are still being built — those steps describe the intended flow, not features you can use today.',
  },
  pidgin: {
    label: 'How e work',
    heading: 'Three steps, no waste trip',
    subtitle:
      'We dey build Argomart so farmers and buyers go fit plan with real store stock, no guesswork.',
    steps: [
      {
        number: '1',
        title: 'Check stock',
        description:
          'See wetin partner store get for stock before you spend money on transport.',
      },
      {
        number: '2',
        title: 'Reserve items',
        description:
          'Hold am for 24 hours so dem go keep am for you for the store.',
      },
      {
        number: '3',
        title: 'Find or sell produce',
        description:
          'Buyers go find produce wey farmers list, and farmers go get another way to reach buyers.',
      },
    ] as StepCopy[],
    note:
      'Stock browsing dey live for registered users. Pickup reservation and produce listing still dey build — those steps na the plan, no be feature you can use today.',
  },
} as const

export default function HowItWorks() {
  const { language } = useLanguage()
  const text = copy[language]

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-white py-16 sm:py-24">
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

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {text.steps.map((step, index) => (
            <li
              key={step.number}
              className="relative rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  {icons[index]}
                </span>
                <span className="text-3xl font-bold text-gray-300" aria-hidden="true">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-center text-sm text-gray-500">{text.note}</p>
      </div>
    </section>
  )
}
