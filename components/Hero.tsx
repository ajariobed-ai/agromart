'use client'

import Image from 'next/image'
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
      className="relative flex min-h-[92svh] items-center justify-center overflow-hidden bg-[#0f4f3e] pb-24 pt-28 text-white sm:min-h-screen sm:pb-32 sm:pt-36"
    >
      {/* Background Image using next/image with priority */}
      <Image
        src={farmerPhoto}
        alt="Nigerian agricultural farmers harvesting fresh local produce"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_35%]"
      />

      {/* Dark gradient overlay for WCAG AA text contrast */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-[#083b2e]/90"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-lime animate-pulse" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/90 sm:text-sm">
              {text.eyebrow}
            </p>
          </div>

          {/* Single H1 Headline */}
          <h1 className="mx-auto mt-6 max-w-4xl font-editorial text-4xl font-light leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.25rem]">
            {text.lead}{' '}
            <span className="font-medium italic text-lime">{text.accent}</span>
          </h1>

          {/* Subtitle / Intro */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-stone-200 sm:text-lg sm:leading-relaxed md:text-xl">
            {text.intro}
          </p>

          {/* Actions */}
          <div className="mx-auto mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <div className="flex w-full flex-col items-center gap-2 sm:w-auto">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                {text.buyerLabel}
              </span>
              <button
                type="button"
                onClick={() => openAuth('signup')}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lime px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-[#083b2e] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#c9ea74] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:w-auto"
              >
                {text.buyerAction}
              </button>
            </div>

            <div className="flex w-full flex-col items-center gap-2 sm:w-auto">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                {text.farmerLabel}
              </span>
              <button
                type="button"
                onClick={() => openAuth('signup')}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-[#0f4f3e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
              >
                {text.farmerAction}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#how-it-works"
        className="group absolute bottom-6 left-1/2 inline-flex min-h-12 -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/15 bg-black/25 px-5 py-2 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm transition hover:border-white/30 hover:bg-black/40 hover:text-white sm:bottom-8"
        aria-label={text.scroll}
      >
        <span>{text.scroll}</span>
        <svg
          viewBox="0 0 20 20"
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 3v13m0 0 5-5m-5 5-5-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </section>
  )
}
