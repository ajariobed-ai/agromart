import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AuthLayout from '@/components/auth/AuthLayout'
import SignupForm from '@/components/auth/SignupForm'
import SetupNotice from '@/components/app/SetupNotice'
import { getCurrentUser } from '@/lib/auth/session'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Create an account — Argomart',
}

export default async function SignupPage() {
  if (!isSupabaseConfigured()) {
    return <SetupNotice />
  }

  const user = await getCurrentUser()
  if (user) redirect('/app')

  return (
    <AuthLayout
      title="Create your Argomart account"
      subtitle="Farmers and buyers use one account. Store staff accounts are created by an Argomart administrator, not from this page."
      footer="By creating an account you agree that this is a development build; policies are not final yet."
    >
      <SignupForm />
    </AuthLayout>
  )
}
