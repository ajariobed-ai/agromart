'use client'

import { useState } from 'react'
import { useLanguage } from '@/components/language/LanguageProvider'

type FaqItem = {
  question: string
  answer: string
}

const copy = {
  en: {
    label: 'FAQ',
    heading: 'Frequently asked questions',
    subtitle:
      'A few details about joining, browsing and selling on Argomart.',
    note: 'Argomart is an early marketplace build. Checkout and payment verification are not available yet.',
    items: [
      {
        question: 'What is Argomart?',
        answer:
          'Argomart is a produce marketplace connecting farmers and buyers in Nigeria. Signed-in users can browse produce listings, while farmers can publish and manage their own listings.',
      },
      {
        question: 'Do I need an account to browse produce?',
        answer:
          'Yes. Create an account with your name, phone number, state, email and a password, then browse the catalogue from your dashboard. Email and password are currently required to sign in.',
      },
      {
        question: 'What information is on a listing?',
        answer:
          'Listings show the produce name, quantity, price and state shared by the farmer. Check the listing details before making arrangements with the seller.',
      },
      {
        question: 'Can I pay for produce on Argomart?',
        answer:
          'No. Checkout and payment verification are not available yet. Do not send payment based only on an unverified message or listing.',
      },
      {
        question: 'How can farmers sell produce?',
        answer:
          'Create an account, open the farmer dashboard and add a listing with your produce, quantity, price and location. You can update or remove your own listings later.',
      },
      {
        question: 'Do I need email to join?',
        answer:
          'Yes. Every new account uses email and password. Add your name, phone number and state during signup.',
      },
      {
        question: 'Are payments handled here?',
        answer:
          'No. Checkout and payment verification are still being prepared. Please confirm availability and payment arrangements directly with the seller.',
      },
      {
        question: 'How can a store contact Argomart?',
        answer:
          'Use the contact form below and include your name, phone number and message. The form is currently a prototype and does not send or store messages.',
      },
    ] as FaqItem[],
  },
  pidgin: {
    label: 'FAQ',
    heading: 'Questions people dey ask',
    subtitle:
      'Small details about joining, browsing and selling for Argomart.',
    note: 'Argomart still dey early stage. Checkout and payment check no dey ready yet.',
    items: [
      {
        question: 'Wetin be Argomart?',
        answer:
          'Argomart na produce marketplace wey join farmers and buyers for Nigeria. People wey don sign in fit browse produce, and farmers fit post and manage their listings.',
      },
      {
        question: 'I need account to browse produce?',
        answer:
          'Yes. Make account with your name, phone, state, email and password, then browse catalogue from your dashboard. Email and password dey required to sign in now.',
      },
      {
        question: 'Wetin listing go show?',
        answer:
          'Listing go show produce name, quantity, price and state wey farmer share. Check the details before you make arrangement with seller.',
      },
      {
        question: 'I fit pay for produce for Argomart?',
        answer:
          'No. Checkout and payment check no dey ready yet. No send payment based only on message or listing wey nobody verify.',
      },
      {
        question: 'How farmer fit sell produce?',
        answer:
          'Make account, open farmer dashboard and add listing with produce, quantity, price and location. You fit update or remove your own listing later.',
      },
      {
        question: 'I need email to join?',
        answer:
          'Yes. Every new account need email and password. Add your name, phone number and state when you sign up.',
      },
      {
        question: 'Argomart dey handle payment?',
        answer:
          'No. Checkout and payment check still dey prepare. Abeg confirm availability and payment arrangement directly with seller.',
      },
      {
        question: 'How I go contact Argomart?',
        answer:
          'Use contact form below and add your name, phone and message. The form still be prototype, e no dey send or save messages.',
      },
    ] as FaqItem[],
  },
} as const

export default function FAQ() {
  const { language } = useLanguage()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const text = copy[language]

  return (
    <section id="faq" className="scroll-mt-20 bg-[#F6F5EF] py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            {text.label}
          </h2>
          <p className="mt-3 font-editorial text-4xl font-light tracking-tight text-gray-900 sm:text-5xl">
            {text.heading}
          </p>
          <p className="mt-4 text-lg text-gray-600">{text.subtitle}</p>
        </div>

        <div className="mt-10 divide-y divide-gray-200/80 overflow-hidden rounded-[18px] bg-white px-5 sm:px-7">
          {text.items.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <div key={faq.question}>
                <h3>
                  <button
                    type="button"
                    id={`faq-trigger-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-gray-900 transition hover:bg-gray-50 sm:px-6"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                        isOpen
                          ? 'rotate-180 border-brand-200 bg-brand-50 text-brand-700'
                          : 'border-gray-200 text-gray-500'
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${index}`}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-sm leading-relaxed text-gray-600 sm:px-6"
                >
                  {faq.answer}
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">{text.note}</p>
      </div>
    </section>
  )
}
