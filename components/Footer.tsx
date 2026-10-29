'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Logo from './Logo'
import Modal from './Modal'

type LegalPage = 'Privacy Policy' | 'Terms of Service' | 'Reservation Policy'

export default function Footer() {
  const [legalPage, setLegalPage] = useState<LegalPage | null>(null)

  return (
    <>
      <footer className="border-t border-gray-200 bg-white text-gray-600">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500">
                An agricultural marketplace for farmers, buyers and stores in Nigeria.
                Check store stock, reserve items for pickup, and discover produce
                listed by farmers.
              </p>
            </div>

            <nav aria-label="Footer navigation">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                Explore
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a href="#top" className="transition hover:text-brand-700">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-brand-700">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="transition hover:text-brand-700">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-brand-700">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition hover:text-brand-700">
                    Contact
                  </a>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-brand-700">
                    Log in / create account
                  </Link>
                </li>
              </ul>
            </nav>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                Coming later
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-gray-500">
                <li>Pickup reservations</li>
                <li>Deposits and payments</li>
                <li>Farmer produce listings</li>
                <li>SMS / phone sign-in</li>
                <li>
                  <a href="#contact" className="text-gray-600 transition hover:text-brand-700">
                    Store partnerships
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                Legal
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                {(['Privacy Policy', 'Terms of Service', 'Reservation Policy'] as LegalPage[]).map(
                  (page) => (
                    <li key={page}>
                      <button
                        type="button"
                        onClick={() => setLegalPage(page)}
                        className="text-left transition hover:text-brand-700"
                      >
                        {page}
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                          Placeholder
                        </span>
                      </button>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-gray-200 pt-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Argomart. All rights reserved.</p>
            <p>Step 2 — accounts, roles and live store stock.</p>
          </div>
        </div>
      </footer>

      {legalPage && (
        <Modal
          title={legalPage}
          badge="Placeholder"
          description={`This ${legalPage.toLowerCase()} has not been written yet. It is a placeholder link; the final document will be published before reservations, deposits or payments are introduced.`}
          onClose={() => setLegalPage(null)}
        />
      )}
    </>
  )
}
