import React from 'react'

type Step = {
  number: string
  title: string
  description: string
  icon: React.ReactNode
}

const steps: Step[] = [
  {
    number: '1',
    title: 'Check stock',
    description:
      'See what a partner store currently lists as available before you spend money on transport.',
    icon: (
      <svg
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
      </svg>
    ),
  },
  {
    number: '2',
    title: 'Reserve items',
    description:
      'Put a 24-hour hold on what you need so it is set aside for collection at the store.',
    icon: (
      <svg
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
      </svg>
    ),
  },
  {
    number: '3',
    title: 'Discover or sell produce',
    description:
      'Buyers find produce listed by farmers, and farmers get another route to reach buyers.',
    icon: (
      <svg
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
      </svg>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            How it works
          </h2>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Three steps, no wasted trips
          </p>
          <p className="mt-4 text-lg text-gray-600">
            Argomart is being built so farmers and buyers can plan around real store
            availability instead of guesswork.
          </p>
        </div>

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.number}
              className="relative rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  {step.icon}
                </span>
                <span
                  className="text-3xl font-bold text-gray-300"
                  aria-hidden="true"
                >
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-center text-sm text-gray-500">
          Stock browsing is live for registered users. Pickup reservations and produce
          listings are still being built — those steps describe the intended flow, not
          features you can use today.
        </p>
      </div>
    </section>
  )
}
