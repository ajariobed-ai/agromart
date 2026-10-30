'use client'

import type { ReactNode } from 'react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import LandingAuthProvider from '@/components/auth/LandingAuthProvider'
import { LanguageProvider } from '@/components/language/LanguageProvider'
import type { Language } from '@/lib/language'

export default function PolicySite({
  initialLanguage,
  authConfigured,
  children,
}: {
  initialLanguage: Language
  authConfigured: boolean
  children: ReactNode
}) {
  return (
    <LanguageProvider initialLanguage={initialLanguage}>
      <LandingAuthProvider configured={authConfigured}>
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#F6F5EF]">
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </LandingAuthProvider>
    </LanguageProvider>
  )
}
