'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/components/language/LanguageProvider'
import Reveal from './landing/Reveal'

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
    className="h-5 w-5"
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
    className="h-5 w-5"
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
    className="h-5 w-5"
    aria-hidden="true"
  >
    <path d="M12 20v-7" />
    <path d="M9 11c-2.8 0-5-2-5-4.6C6.8 6.4 9 8.4 9 11Z" />
    <path d="M15 11c2.8 0 5-2 5-4.6C17.2 6.4 15 8.4 15 11Z" />
    <path d="M12 13c0-3.3 1.8-6 4-6-3.3-1-4 3-4 6Z" />
  </svg>,
]

const stepImages = [
  {
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    alt: 'Argomart member setting up their profile on mobile device',
  },
  {
    src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    alt: 'Fresh local tomatoes, peppers, and farm produce at the market',
  },
  {
    src: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    alt: 'Local farmer harvesting fresh agricultural produce in a green field',
  },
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
    <section id="how-it-works" className="scroll-mt-20 bg-canvas py-20 sm:py-28">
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

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {text.steps.map((step, index) => (
            <li key={step.number} className="h-full">
              <Reveal delayMs={index * 120} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-elevated">
                  {/* Step Image using next/image with responsive sizes */}
                  <div className="relative h-52 w-full overflow-hidden bg-stone-100 sm:h-56">
                    <Image
                      src={stepImages[index].src}
                      alt={stepImages[index].alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
                      aria-hidden="true"
                    />
                    {/* Floating Step Number Badge */}
                    <div className="absolute bottom-3 left-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3 py-1 backdrop-blur-md">
                      <span className="font-editorial text-base font-medium text-lime">
                        0{step.number}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-white">
                        Step {step.number}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[#0f4f3e] shadow-2xs transition-colors duration-200 group-hover:bg-[#bad2c9]/60">
                        {icons[index]}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                    </div>
                    <p className="mt-3.5 flex-1 text-sm leading-relaxed text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delayMs={300}>
          <div className="mx-auto mt-10 max-w-md rounded-full bg-stone-100 px-4 py-2 text-center text-xs text-stone-500">
            {text.note}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
