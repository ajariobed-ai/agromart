'use client'

import { useRef, useState } from 'react'
import { useLanguage } from '@/components/language/LanguageProvider'
import Reveal from './landing/Reveal'

type EnquiryType = 'general' | 'store-partnership' | 'farmer-produce' | 'reservation-support'

type FormValues = {
  fullName: string
  phone: string
  email: string
  enquiryType: EnquiryType
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

type Messages = {
  nameRequired: string
  phoneRequired: string
  phoneInvalid: string
  emailInvalid: string
  messageRequired: string
}

const emptyForm: FormValues = {
  fullName: '',
  phone: '',
  email: '',
  enquiryType: 'general',
  message: '',
}

function validate(values: FormValues, messages: Messages): FormErrors {
  const errors: FormErrors = {}

  if (!values.fullName.trim()) {
    errors.fullName = messages.nameRequired
  }

  const digits = values.phone.replace(/[^\d]/g, '')
  if (!values.phone.trim()) {
    errors.phone = messages.phoneRequired
  } else if (digits.length < 7 || digits.length > 15) {
    errors.phone = messages.phoneInvalid
  }

  if (
    values.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
  ) {
    errors.email = messages.emailInvalid
  }

  if (!values.message.trim()) {
    errors.message = messages.messageRequired
  }

  return errors
}

const copy = {
  en: {
    label: 'Contact',
    heading: 'Get in touch',
    subtitle:
      'Questions about Argomart, or a store that wants to join? Send us a message.',
    prototypeLabel: 'Prototype notice:',
    prototypeBody:
      'this form does not send or store anything yet. Messages are not delivered to Argomart.',
    successHeading: 'This contact form is a prototype',
    successBody:
      'Nothing was sent or saved. A messaging service is not connected yet, so your message has not reached anyone and no details were stored in this browser. The form will be connected in a later step.',
    back: 'Back to the form',
    name: 'Full name',
    phone: 'Phone number',
    email: 'Email address',
    emailOptional: '(optional)',
    enquiryType: 'Enquiry type',
    message: 'Message',
    submit: 'Submit enquiry',
    namePlaceholder: 'e.g. Amina Bello',
    phonePlaceholder: 'e.g. 0803 123 4567',
    emailPlaceholder: 'you@example.com',
    messagePlaceholder: 'Tell us about your enquiry.',
    required: '(required)',
    errors: {
      nameRequired: 'Enter your full name.',
      phoneRequired: 'Enter a phone number.',
      phoneInvalid: 'Enter a valid phone number, including the country code if needed.',
      emailInvalid: 'Enter a valid email address, or leave this field empty.',
      messageRequired: 'Tell us how we can help.',
    } satisfies Messages,
    options: [
      { value: 'general', label: 'General enquiry' },
      { value: 'store-partnership', label: 'Store partnership' },
      { value: 'farmer-produce', label: 'Farmer produce listing' },
      { value: 'reservation-support', label: 'Reservation support' },
    ] as { value: EnquiryType; label: string }[],
  },
  pidgin: {
    label: 'Contact',
    heading: 'Talk to us',
    subtitle:
      'You get question about Argomart, or store wan join? Send us message.',
    prototypeLabel: 'Prototype notice:',
    prototypeBody:
      'this form no dey send or store anything yet. Message no dey reach Argomart.',
    successHeading: 'This contact form na prototype',
    successBody:
      'Nothing send or save. We never connect messaging service, so your message never reach anybody and we no store any detail for this browser. We go connect the form later.',
    back: 'Go back to form',
    name: 'Your full name',
    phone: 'Phone number',
    email: 'Email address',
    emailOptional: '(if you get one)',
    enquiryType: 'Wetin you wan ask about',
    message: 'Message',
    submit: 'Send message',
    namePlaceholder: 'e.g. Amina Bello',
    phonePlaceholder: 'e.g. 0803 123 4567',
    emailPlaceholder: 'you@example.com',
    messagePlaceholder: 'Tell us wetin you wan ask.',
    required: '(we need am)',
    errors: {
      nameRequired: 'Enter your full name.',
      phoneRequired: 'Enter phone number.',
      phoneInvalid: 'Enter correct phone number, include country code if e need.',
      emailInvalid: 'Enter correct email address, or leave am empty.',
      messageRequired: 'Tell us how we fit help.',
    } satisfies Messages,
    options: [
      { value: 'general', label: 'General question' },
      { value: 'store-partnership', label: 'Store partnership' },
      { value: 'farmer-produce', label: 'Farmer produce listing' },
      { value: 'reservation-support', label: 'Reservation support' },
    ] as { value: EnquiryType; label: string }[],
  },
} as const

export default function ContactForm() {
  const { language } = useLanguage()
  const text = copy[language]
  const [values, setValues] = useState<FormValues>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const update = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values, text.errors)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0]
      const field = formRef.current?.querySelector<HTMLElement>(
        `[name="${firstInvalid}"]`
      )
      field?.focus()
      return
    }

    setSubmitted(true)
  }

  const fieldClass = (field: keyof FormValues) =>
    `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 shadow-xs transition placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
        : 'border-stone-200 focus:border-brand-600 focus:ring-brand-600'
    }`

  return (
    <section id="contact" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700 sm:text-sm">
              {text.label}
            </h2>
            <p className="mt-3 font-editorial text-3xl font-light tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
              {text.heading}
            </p>
            <p className="mt-4 text-base text-gray-600 sm:text-lg">{text.subtitle}</p>
          </div>
        </Reveal>

        <Reveal delayMs={150}>
          <div className="mt-12 rounded-2xl border border-stone-200/80 bg-canvas p-6 shadow-card sm:p-10">
            {submitted ? (
              <div
                role="status"
                className="rounded-xl border border-brand-200 bg-brand-50 p-8 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-[#0f4f3e]">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-900">{text.successHeading}</h3>
                <p className="mt-3 text-sm leading-relaxed text-gray-700">
                  {text.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setValues(emptyForm)
                    setErrors({})
                  }}
                  className="mt-6 rounded-full border border-brand-600 bg-white px-6 py-2.5 text-sm font-semibold text-brand-700 shadow-xs transition hover:bg-brand-50"
                >
                  {text.back}
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className="mb-6 rounded-xl border border-amber-200/60 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
                  <span className="font-semibold">{text.prototypeLabel}</span>{' '}
                  {text.prototypeBody}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold text-stone-800"
                    >
                      {text.name} <RequiredMark label={text.required} />
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(event) => update('fullName', event.target.value)}
                      aria-required="true"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      className={fieldClass('fullName')}
                      placeholder={text.namePlaceholder}
                    />
                    {errors.fullName && (
                      <p id="fullName-error" className="mt-2 text-xs font-medium text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-stone-800"
                    >
                      {text.phone} <RequiredMark label={text.required} />
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={(event) => update('phone', event.target.value)}
                      aria-required="true"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      className={fieldClass('phone')}
                      placeholder={text.phonePlaceholder}
                    />
                    {errors.phone && (
                      <p id="phone-error" className="mt-2 text-xs font-medium text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-stone-800"
                    >
                      {text.email}{' '}
                      <span className="font-normal text-stone-500">
                        {text.emailOptional}
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(event) => update('email', event.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={fieldClass('email')}
                      placeholder={text.emailPlaceholder}
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-2 text-xs font-medium text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enquiryType"
                      className="block text-sm font-semibold text-stone-800"
                    >
                      {text.enquiryType} <RequiredMark label={text.required} />
                    </label>
                    <select
                      id="enquiryType"
                      name="enquiryType"
                      value={values.enquiryType}
                      onChange={(event) =>
                        update('enquiryType', event.target.value as EnquiryType)
                      }
                      aria-required="true"
                      className="mt-2 block w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 shadow-xs transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600"
                    >
                      {text.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="message"
                      className="block text-sm font-semibold text-stone-800"
                    >
                      {text.message} <RequiredMark label={text.required} />
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={values.message}
                      onChange={(event) => update('message', event.target.value)}
                      aria-required="true"
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                      className={fieldClass('message')}
                      placeholder={text.messagePlaceholder}
                    />
                    {errors.message && (
                      <p id="message-error" className="mt-2 text-xs font-medium text-red-600">
                        {errors.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#0f4f3e] px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#083b2e] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4f3e] sm:w-auto"
                  >
                    {text.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function RequiredMark({ label }: { label: string }) {
  return (
    <>
      <span className="text-red-600" aria-hidden="true">
        *
      </span>
      <span className="sr-only">{label}</span>
    </>
  )
}
