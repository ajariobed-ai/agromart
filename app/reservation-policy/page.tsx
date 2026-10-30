import type { Metadata } from 'next'
import PolicyRoute from '@/components/policies/PolicyRoute'

export const metadata: Metadata = { title: 'Reservation Policy — Argomart' }

export default function ReservationPolicyPage() {
  return <PolicyRoute policy="reservation" />
}
