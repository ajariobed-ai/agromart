'use client'

import CountUp from './CountUp'
import Reveal from './Reveal'
import { useLanguage } from '@/components/language/LanguageProvider'

type StatItem = {
  value: number
  prefix?: string
  suffix?: string
  label: string
}

const copy = {
  en: {
    stats: [
      { value: 36, suffix: ' States', label: 'Nationwide coverage across Nigeria' },
      { value: 100, suffix: '%', label: 'Direct from local farmers & growers' },
      { value: 0, prefix: '₦', suffix: '', label: 'Listing fee for smallholder farmers' },
      { value: 2, suffix: ' Languages', label: 'Bilingual access in English & Pidgin' },
    ] as StatItem[],
  },
  pidgin: {
    stats: [
      { value: 36, suffix: ' States', label: 'Full reach across every state for Nigeria' },
      { value: 100, suffix: '%', label: 'Direct from farmers wey dey grow am' },
      { value: 0, prefix: '₦', suffix: '', label: 'Free to post produce for farmers' },
      { value: 2, suffix: ' Languages', label: 'English and Pidgin carry everyone follow' },
    ] as StatItem[],
  },
}

export default function StatCounters() {
  const { language } = useLanguage()
  const items = copy[language].stats

  return (
    <section className="border-b border-stone-200/60 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-2 gap-8 divide-y divide-stone-100 sm:divide-y-0 md:grid-cols-4 md:divide-x md:divide-stone-200/70">
            {items.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center text-center ${
                  idx > 0 ? 'pt-6 sm:pt-0 sm:px-4' : 'sm:px-4'
                }`}
              >
                <div className="font-editorial text-4xl font-normal tracking-tight text-[#0f4f3e] sm:text-5xl lg:text-6xl">
                  <CountUp
                    end={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </div>
                <p className="mt-2 max-w-[180px] text-xs font-medium leading-snug text-stone-600 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
