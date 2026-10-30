import type { Metadata } from 'next'
import PolicyRoute from '@/components/policies/PolicyRoute'

export const metadata: Metadata = { title: 'Terms of Service — Argomart' }

export default function TermsOfServicePage() {
  return <PolicyRoute policy="terms" />
}
