import type { Metadata } from 'next'
import PolicyRoute from '@/components/policies/PolicyRoute'

export const metadata: Metadata = { title: 'Privacy Policy — Argomart' }

export default function PrivacyPolicyPage() {
  return <PolicyRoute policy="privacy" />
}
