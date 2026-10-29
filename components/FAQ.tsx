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
      'What works today, how reservations are meant to work, and what is still being built.',
    note:
      'Policies described here are indicative. The published reservation policy will govern once reservations are released.',
    items: [
      {
        question: 'What is Argomart?',
        answer:
          'Argomart is an agricultural marketplace for Nigeria that brings together three groups: farmers, buyers, and agricultural stores. Accounts and a live store-stock catalogue are available now, so registered users can check prices and quantities before travelling. Pickup reservations and farmer produce listings are still being built.',
      },
      {
        question: 'Do I need an account to browse store stock?',
        answer:
          'Yes. The catalogue is available to signed-in users only, because prices and stock levels come from partner stores. Create an account with your name, phone number, state, email and a password, then open Browse stock from your dashboard. Email/password is the only sign-in method today; phone/SMS login needs extra setup and is not available yet.',
      },
      {
        question: 'How do store reservations work?',
        answer:
          'A reservation is a request for a store to hold specific items for you. You would choose items from a store listing, place a reservation, and collect them at the store within the reservation window. Reservations are not available yet — this is the intended flow and will be built in a later step.',
      },
      {
        question: 'What happens to a reservation after 24 hours?',
        answer:
          'A reservation is intended to last 24 hours. If the items are not collected within that window, the reservation is expected to expire and the items return to the store available stock. Where a deposit was paid, it may be forfeited when pickup is missed. The final rules will be set out in the published reservation policy before the feature goes live.',
      },
      {
        question: 'How are reservation deposits handled?',
        answer:
          'A deposit is intended to secure a reservation and is deducted from the price of the item when you collect it, so it is not an extra charge on top of the price. The deposit amount or percentage has not been decided and is not published yet. No payments are processed on this site today.',
      },
      {
        question: 'How can farmers sell produce?',
        answer:
          'Farmers can create an account today and browse store stock. A seller flow for listing produce — including how listings are reviewed, priced and fulfilled — is still to be built and is not implemented yet. You can register interest through the contact form below and choose Farmer produce listing as the enquiry type. Submitting the form does not create a listing or a sale.',
      },
      {
        question: 'Can a farmer register without an email address?',
        answer:
          'Not yet. Accounts currently require an email address and a password; if the email field is left empty, the sign-up form explains that an email is required rather than pretending a phone login happened. Phone-first and SMS sign-in are planned, but they need extra SMS provider setup and do not work today. The phone number you enter is saved on your profile for later.',
      },
      {
        question: 'How can a store ask to join Argomart?',
        answer:
          'Use the contact form below and select Store partnership as the enquiry type, then describe your store and location. The form is currently a prototype that does not send or store messages, so treat it as a preview of the intended process. Store onboarding itself is not open yet.',
      },
    ] as FaqItem[],
  },
  pidgin: {
    label: 'FAQ',
    heading: 'Questions people dey ask',
    subtitle:
      'Wetin dey work today, how reservation suppose work, and wetin still dey build.',
    note:
      'Policies wey dey here na indication. Published reservation policy go govern when reservation launch.',
    items: [
      {
        question: 'Wetin be Argomart?',
        answer:
          'Argomart na agric marketplace for Nigeria wey join farmers, buyers and agric stores. Account and live store-stock catalogue dey available now, so registered people fit check price and quantity before dem travel. Pickup reservation and farmer produce listing still dey build.',
      },
      {
        question: 'I need account before I fit check store stock?',
        answer:
          'Yes. Catalogue na only for people wey don sign in, because price and stock dey come from partner stores. Make account with your name, phone, state, email and password, then open Browse stock from dashboard. Email/password na the only sign-in today; phone/SMS login need extra setup and e no dey yet.',
      },
      {
        question: 'How store reservation go work?',
        answer:
          'Reservation na request for store to hold some items for you. You go pick items from store listing, place reservation, then collect within the reservation window. Reservation no dey available yet — na the plan and we go build am later.',
      },
      {
        question: 'Wetin happen to reservation after 24 hours?',
        answer:
          'Reservation suppose last 24 hours. If you no collect within that time, e go expire and items go go back to store stock. If you pay deposit, you fit lose am when you miss pickup. Final rules go dey for published reservation policy before we launch.',
      },
      {
        question: 'How deposit for reservation dey work?',
        answer:
          'Deposit na to secure reservation and dem go remove am from item price when you collect, so e no be extra charge. We never decide deposit amount or percentage. No payment dey this site today.',
      },
      {
        question: 'How farmer fit sell produce?',
        answer:
          'Farmers fit make account today and check store stock. Seller flow for produce listing — how listing go dey reviewed, priced and fulfilled — still dey build and e no dey implemented. You fit show interest with contact form below and choose Farmer produce listing. Submitting the form no create listing or sale.',
      },
      {
        question: 'Farmer fit register without email address?',
        answer:
          'Not yet. Account need email and password now; if you leave email empty, signup form go explain say email required, e no go pretend say phone login happen. Phone-first and SMS sign-in na plan, but dem need extra SMS provider setup and e no dey work today. Phone number you enter go save for your profile for later.',
      },
      {
        question: 'How store fit ask to join Argomart?',
        answer:
          'Use contact form below and choose Store partnership, then describe your store and where e dey. The form na prototype wey no dey send or store message, so na preview of the process. Store onboarding itself never open.',
      },
    ] as FaqItem[],
  },
} as const

export default function FAQ() {
  const { language } = useLanguage()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const text = copy[language]

  return (
    <section id="faq" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            {text.label}
          </h2>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {text.heading}
          </p>
          <p className="mt-4 text-lg text-gray-600">{text.subtitle}</p>
        </div>

        <div className="mt-10 divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white">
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
