'use client'

import { useLanguage } from '@/components/language/LanguageProvider'
import { useLandingAuth } from '@/components/auth/LandingAuthProvider'

const copy = {
  en: {
    eyebrow: 'A marketplace rooted in Nigeria',
    lead: 'Good food begins with the',
    accent: 'people who grow it.',
    intro:
      'Meet the farmers behind your food. Find fresh produce, share your harvest, and make every connection count.',
    buyerLabel: 'For buyers',
    buyerAction: 'Find fresh produce',
    farmerLabel: 'For farmers',
    farmerAction: 'Bring your harvest to market',
    scroll: 'Scroll to discover',
  },
  pidgin: {
    eyebrow: 'Marketplace wey grow for Nigeria',
    lead: 'Better food dey start with the',
    accent: 'people wey grow am.',
    intro:
      'Meet the farmers behind your food. Find fresh produce, share your harvest, and make every connection count.',
    buyerLabel: 'For buyers',
    buyerAction: 'Find fresh produce',
    farmerLabel: 'For farmers',
    farmerAction: 'Bring your harvest to market',
    scroll: 'Scroll to explore',
  },
} as const

const farmerPhoto =
  'https://images.unsplash.com/photo-1727235314154-adced9445afc?auto=format&fit=crop&w=2400&q=85'

export default function Hero() {
  const { language } = useLanguage()
  const { openAuth } = useLandingAuth()
  const text = copy[language]

  return (
    <section
      id="top"
      className="relative flex min-h-[90svh] items-center overflow-hidden bg-[#1E2A18] pb-24 pt-32 text-white sm:min-h-screen sm:pb-28 sm:pt-36"
    >
      <div
        className="absolute inset-0 bg-cover bg-[center_42%]"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(30,42,24,.4) 0%, rgba(30,42,24,.4) 100%), url("${farmerPhoto}")`,
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/85 sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[#BDE35B]" aria-hidden="true" />
            {text.eyebrow}
          </p>
          <h1 className="mx-auto mt-7 max-w-4xl font-editorial text-5xl font-light leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            {text.lead}{' '}
            <span className="font-semibold">{text.accent}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:mt-8 sm:text-lg">
            {text.intro}
          </p>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-10">
            <div className="flex flex-col items-center gap-3 sm:items-end">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
                {text.buyerLabel}
              </p>
              <button
                type="button"
                onClick={() => openAuth('signup')}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#B8D2EC] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-[#0F4F3E] transition-colors hover:bg-[#c9dcf0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
              >
                {text.buyerAction}
              </button>
            </div>
            <div className="flex flex-col items-center gap-3 sm:items-start">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
                {text.farmerLabel}
              </p>
              <button
                type="button"
                onClick={() => openAuth('signup')}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-wide text-[#0F4F3E] transition-colors hover:bg-[#F6F5EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
              >
                {text.farmerAction}
              </button>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#how-it-works"
        className="absolute bottom-6 left-1/2 inline-flex min-h-12 -translate-x-1/2 items-center gap-3 rounded-full px-4 text-xs font-medium tracking-wide text-white/80 transition hover:text-white sm:bottom-8"
      >
        <span>{text.scroll}</span>
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
          <path d="M10 3v13m0 0 5-5m-5 5-5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  )
}
