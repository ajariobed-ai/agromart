import { cookies } from 'next/headers'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import StatCounters from '@/components/landing/StatCounters'
import MessageBlock from '@/components/landing/MessageBlock'
import HowItWorks from '@/components/HowItWorks'
import Benefits from '@/components/Benefits'
import FAQ from '@/components/FAQ'
import ContactForm from '@/components/ContactForm'
import Footer from '@/components/Footer'
import LandingAuthProvider from '@/components/auth/LandingAuthProvider'
import { LanguageProvider } from '@/components/language/LanguageProvider'
import { LANGUAGE_COOKIE, normalizeLanguage } from '@/lib/language'
import { isNeonAuthConfigured } from '@/src/server/auth'

export default async function Home() {
  const cookieStore = await cookies()
  const initialLanguage = normalizeLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value)
  const skipLabel =
    initialLanguage === 'pidgin' ? 'Go to main content' : 'Skip to main content'

  return (
    <LanguageProvider initialLanguage={initialLanguage}>
      <LandingAuthProvider configured={isNeonAuthConfigured()}>
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#F6F5EF]">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-700 focus:shadow-lg"
          >
            {skipLabel}
          </a>
          <Header />
          <main id="main" className="flex-1">
            <Hero />
            <StatCounters />
            <MessageBlock />
            <HowItWorks />
            <Benefits />
            <FAQ />
            <ContactForm />
          </main>
          <Footer />
        </div>
      </LandingAuthProvider>
    </LanguageProvider>
  )
}
