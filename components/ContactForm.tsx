'use client'

import React, { useRef, useState } from 'react'

type EnquiryType = 'general' | 'store-partnership' | 'farmer-produce' | 'reservation-support'

type FormValues = {
  fullName: string
  phone: string
  email: string
  enquiryType: EnquiryType
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const emptyForm: FormValues = {
  fullName: '',
  phone: '',
  email: '',
  enquiryType: 'general',
  message: '',
}

const enquiryOptions: { value: EnquiryType; label: string }[] = [
  { value: 'general', label: 'General enquiry' },
  { value: 'store-partnership', label: 'Store partnership' },
  { value: 'farmer-produce', label: 'Farmer produce listing' },
  { value: 'reservation-support', label: 'Reservation support' },
]

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.'
  }

  const digits = values.phone.replace(/[^\d]/g, '')
  if (!values.phone.trim()) {
    errors.phone = 'Enter a phone number.'
  } else if (digits.length < 7 || digits.length > 15) {
    errors.phone = 'Enter a valid phone number, including the country code if needed.'
  }

  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address, or leave this field empty.'
  }

  if (!values.message.trim()) {
    errors.message = 'Tell us how we can help.'
  }

  return errors
}

export default function ContactForm() {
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
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0]
      const field = formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
      field?.focus()
      return
    }

    setSubmitted(true)
  }

  const fieldClass = (field: keyof FormValues) =>
    `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 shadow-sm transition placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
        : 'border-gray-300 focus:border-brand-600 focus:ring-brand-600'
    }`

  return (
    <section id="contact" className="scroll-mt-20 bg-gray-50 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Contact
          </h2>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Get in touch
          </p>
          <p className="mt-4 text-lg text-gray-600">
            Questions about Argomart, or a store that wants to join? Send us a message.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          {submitted ? (
            <div role="status" className="rounded-xl border border-brand-200 bg-brand-50 p-6 text-center">
              <h3 className="text-lg font-bold text-gray-900">
                This contact form is a prototype
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-700">
                Nothing was sent or saved. A messaging service is not connected yet, so
                your message has not reached anyone and no details were stored in this
                browser. The form will be connected in a later step.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setValues(emptyForm)
                  setErrors({})
                }}
                className="mt-6 rounded-xl border border-brand-600 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
              >
                Back to the form
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                <span className="font-semibold">Prototype notice:</span> this form does not
                send or store anything yet. Messages are not delivered to Argomart.
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-sm font-semibold text-gray-900">
                    Full name <RequiredMark />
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
                    placeholder="e.g. Amina Bello"
                  />
                  {errors.fullName && (
                    <p id="fullName-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-900">
                    Phone number <RequiredMark />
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
                    placeholder="e.g. 0803 123 4567"
                  />
                  {errors.phone && (
                    <p id="phone-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-900">
                    Email address{' '}
                    <span className="font-normal text-gray-500">(optional)</span>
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
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="enquiryType" className="block text-sm font-semibold text-gray-900">
                    Enquiry type <RequiredMark />
                  </label>
                  <select
                    id="enquiryType"
                    name="enquiryType"
                    value={values.enquiryType}
                    onChange={(event) => update('enquiryType', event.target.value as EnquiryType)}
                    aria-required="true"
                    className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600"
                  >
                    {enquiryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-900">
                    Message <RequiredMark />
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
                    placeholder="Tell us about your enquiry."
                  />
                  {errors.message && (
                    <p id="message-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-brand-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:w-auto sm:px-8"
              >
                Submit enquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function RequiredMark() {
  return (
    <>
      <span className="text-red-600" aria-hidden="true">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  )
}
