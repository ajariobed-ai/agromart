'use client'

import Reveal from './Reveal'
import { useLanguage } from '@/components/language/LanguageProvider'

const copy = {
  en: {
    tag: 'Our Commitment',
    headline: 'Bridging the distance between Nigeria’s harvest and table.',
    paragraph1:
      'Every week, tons of nutritious food go unharvested or unsold while urban buyers struggle with skyrocketing market prices. Argomart was created to solve this gap.',
    paragraph2:
      'By bringing verified local store stock and farmer listings onto one shared platform, **we give farmers direct market reach** and **enable buyers to know what is in stock before they travel**—saving crucial time, money, and harvest.',
  },
  pidgin: {
    tag: 'Wetin We Stand For',
    headline: 'Connecting Nigerian farmers and buyers without wahala.',
    paragraph1:
      'Every week, plenty good food dey spoil for farm or remain unsold, while market prices dey go up for town. Argomart come to make things better.',
    paragraph2:
      'As we bring store stock and farmer produce come one open place, **we dey help farmers sell their goods fast** and **make buyers see wetin dey ground before dem travel**—saving time, money, and transport.',
  },
} as const

export default function MessageBlock() {
  const { language } = useLanguage()
  const text = copy[language]

  // Render markdown bold **text** safely
  const renderFormatted = (content: string) => {
    const parts = content.split(/(\*\*.*?\*\*)/g)
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="font-semibold text-stone-900">
            {part.slice(2, -2)}
          </strong>
        )
      }
      return part
    })
  }

  return (
    <section className="bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-3xl border border-stone-200/80 bg-white/70 p-8 text-center shadow-soft backdrop-blur-xs sm:p-12 sm:text-left">
            <div className="inline-block rounded-full bg-brand-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0f4f3e]">
              {text.tag}
            </div>
            <h2 className="mt-4 font-editorial text-2xl font-light leading-snug tracking-tight text-stone-900 sm:text-3xl md:text-4xl">
              {text.headline}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600 sm:text-lg sm:leading-relaxed">
              <p>{text.paragraph1}</p>
              <p>{renderFormatted(text.paragraph2)}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
