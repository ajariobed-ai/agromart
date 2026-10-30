'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/language/LanguageProvider'
import { policyCopy, type PolicyId } from './policy-copy'

const links = [
  { id: 'privacy', href: '/privacy', label: 'Privacy Policy' },
  { id: 'terms', href: '/terms', label: 'Terms of Service' },
  { id: 'reservation', href: '/reservation-policy', label: 'Reservation Policy' },
] as const

export default function PolicyDocument({ policy }: { policy: PolicyId }) {
  const { language } = useLanguage()
  const copy = policyCopy[policy][language]

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white px-6 py-8 shadow-card sm:px-10 sm:py-12">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Argomart · Legal</p>
        <h1 className="mt-3 font-editorial text-3xl font-light tracking-tight text-gray-950 sm:text-5xl">{copy.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700">{copy.intro}</p>
        <p className="mt-3 text-sm text-gray-500">{copy.updated}</p>

        <nav aria-label={language === 'pidgin' ? 'Other policy pages' : 'Other policy pages'} className="mt-7 flex flex-wrap gap-2 border-b border-stone-200 pb-7">
          {links.map((item) => (
            <Link key={item.id} href={item.href} aria-current={item.id === policy ? 'page' : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${item.id === policy ? 'bg-brand-700 text-white' : 'bg-stone-100 text-gray-700 hover:bg-stone-200'}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 space-y-8">
          {copy.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold text-gray-900">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-sm leading-7 text-gray-700 sm:text-base">{paragraph}</p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-7 text-gray-700 sm:text-base">
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-brand-50 p-5">
          <h2 className="font-bold text-brand-950">{copy.contactLabel}</h2>
          <a className="mt-2 inline-block font-semibold text-brand-800 underline underline-offset-4" href="mailto:janhenry154@gmail.com">janhenry154@gmail.com</a>
        </div>
      </div>
    </article>
  )
}
