'use client'

import Link from 'next/link'
import { useState } from 'react'
import Modal from './Modal'
import { useLanguage } from '@/components/language/LanguageProvider'

const copy = {
  en: {
    badge: 'Built for farmers, buyers and agricultural stores in Nigeria',
    headingLead: "Know what's in stock",
    headingAccent: 'before you travel.',
    intro:
      'Check live agricultural store stock before you travel. Accounts and the store catalogue are open now; pickup reservations and farmer produce listings are being built next.',
    getStarted: 'Get started',
    sellProduce: "I'm a farmer — sell produce",
    highlights: ['Live store stock and prices', 'Email and password sign-in'],
    cardTitle: 'Sample store inventory',
    cardSubtitle: 'Illustration, not live data',
    preview: 'Preview',
    cardItems: [
      { name: 'NPK fertilizer · 50 kg', status: 'In stock', tone: 'text-brand-100' },
      { name: 'Hybrid maize seed · 25 kg', status: 'In stock', tone: 'text-brand-100' },
      { name: 'Knapsack sprayer · 16 L', status: 'Low stock', tone: 'text-amber-200' },
    ],
    cardNote: 'Reservations will hold an item for 24 hours once the feature is released.',
    produceNoticeTitle: 'Selling produce is not available yet',
    produceNoticeBody:
      'You can create an account and browse store stock today. The farmer produce listing flow is still being built, so this button does not start a listing or a sale.',
    notBuiltBadge: 'Not built yet',
  },
  pidgin: {
    badge: 'For farmers, buyers and agric stores for Nigeria',
    headingLead: 'Know wetin dey stock',
    headingAccent: 'before you waka go.',
    intro:
      'Check live stock for agric store before you travel. Account and store catalogue dey open now; pickup reservation and farmer produce listing dey come soon.',
    getStarted: 'Start now',
    sellProduce: 'I be farmer — sell produce',
    highlights: ['Live store stock and price', 'Email and password sign-in'],
    cardTitle: 'Sample store stock',
    cardSubtitle: 'Na example, no be live data',
    preview: 'Preview',
    cardItems: [
      { name: 'NPK fertilizer · 50 kg', status: 'Dey stock', tone: 'text-brand-100' },
      { name: 'Hybrid maize seed · 25 kg', status: 'Dey stock', tone: 'text-brand-100' },
      { name: 'Knapsack sprayer · 16 L', status: 'Small remain', tone: 'text-amber-200' },
    ],
    cardNote: 'Reservation go hold item for 24 hours when we launch am.',
    produceNoticeTitle: 'Selling produce never ready',
    produceNoticeBody:
      'You can make account and check store stock today. The farmer produce listing flow still dey build, so this button no start listing or sale.',
    notBuiltBadge: 'Never ready',
  },
} as const

export default function Hero() {
  const { language } = useLanguage()
  const [showProduceNotice, setShowProduceNotice] = useState(false)
  const text = copy[language]

  return (
    <>
      <section
        id="top"
        className="relative overflow-hidden border-b border-gray-100 bg-gradient-to-b from-brand-50 via-white to-gray-50 py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="text-center lg:col-span-7 lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 text-xs font-semibold text-brand-800">
                <span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden="true" />
                {text.badge}
              </p>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-5xl xl:text-6xl">
                {text.headingLead}{' '}
                <span className="text-brand-700">{text.headingAccent}</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 sm:text-xl lg:mx-0">
                {text.intro}
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <Link
                  href="/signup"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 sm:w-auto"
                >
                  {text.getStarted}
                  <svg
                    className="ml-2 h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 5l7 7-7 7M21 12H3" />
                  </svg>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowProduceNotice(true)}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-gray-300 bg-white px-8 py-4 text-base font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50 sm:w-auto"
                >
                  {text.sellProduce}
                </button>
              </div>

              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-gray-600 lg:justify-start">
                {text.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-center gap-2">
                    <CheckIcon />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            {/* Original CSS/SVG illustration of a store stock card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md rounded-3xl bg-brand-700 p-6 text-white shadow-2xl sm:p-8">
                <div className="flex items-center justify-between border-b border-white/20 pb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M3 10l9-6 9 6v9a1 1 0 01-1 1H4a1 1 0 01-1-1v-9z" />
                        <path d="M9 20v-6h6v6" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-sm font-bold">{text.cardTitle}</p>
                      <p className="text-xs text-brand-100">{text.cardSubtitle}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
                    {text.preview}
                  </span>
                </div>

                <ul className="mt-5 space-y-3">
                  {text.cardItems.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3"
                    >
                      <span className="text-sm font-semibold">{item.name}</span>
                      <span className={`shrink-0 text-xs font-bold ${item.tone}`}>
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 border-t border-white/20 pt-4 text-xs text-brand-100">
                  {text.cardNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showProduceNotice && (
        <Modal
          title={text.produceNoticeTitle}
          badge={text.notBuiltBadge}
          description={text.produceNoticeBody}
          onClose={() => setShowProduceNotice(false)}
        />
      )}
    </>
  )
}

function CheckIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 text-brand-600"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  )
}
