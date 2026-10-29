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
    heading: 'A simpler way to meet the harvest',
    subtitle:
      'Create an account to explore fresh produce or share what you grow with people looking for it.',
    steps: [
      {
        number: '1',
        title: 'Create an account',
        description:
          'Join as a buyer or farmer and make a profile for the Argomart marketplace.',
      },
      {
        number: '2',
        title: 'Explore produce',
        description:
          'Browse farmer listings with prices and availability in one place.',
      },
      {
        number: '3',
        title: 'Share your harvest',
        description:
          'Farmers can add produce and update a listing when availability changes.',
      },
    ] as StepCopy[],
    note:
      'Argomart is an early marketplace build. Checkout and payment verification are not available yet.',
  },
  pidgin: {
    label: 'How e work',
    heading: 'Make market connection easier',
    subtitle:
      'Create account to find fresh produce or show people wetin you grow.',
    steps: [
      {
        number: '1',
        title: 'Create account',
        description:
          'Join as buyer or farmer and set up your Argomart profile.',
      },
      {
        number: '2',
        title: 'Find produce',
        description:
          'Browse farmer listings, prices and wetin dey available.',
      },
      {
        number: '3',
        title: 'Share your harvest',
        description:
          'Farmers fit add produce and update their listing when things change.',
      },
    ] as StepCopy[],
    note:
      'Argomart still dey early stage. Checkout and payment check no dey ready yet.',
  },
} as const

export default function HowItWorks() {
  const { language } = useLanguage()
  const text = copy[language]

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-[#F6F5EF] py-20 sm:py-28">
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

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {text.steps.map((step, index) => (
            <li
              key={step.number}
              className="relative rounded-[18px] bg-white p-6 shadow-[0_10px_35px_rgba(15,79,62,0.07)] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B8D2EC]/50 text-brand-700">
                  {icons[index]}
                </span>
                <span className="font-editorial text-3xl font-light text-brand-700/45" aria-hidden="true">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold text-gray-900">{step.title}</h3>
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
