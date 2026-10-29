import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AuthLayout from '@/components/auth/AuthLayout'
import SignupForm from '@/components/auth/SignupForm'
import Alert from '@/components/ui/Alert'
import { getCurrentUser } from '@/lib/auth/session'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Create an account — Argomart',
}

export default async function SignupPage() {
  const user = await getCurrentUser()
  if (user) redirect('/app')

  return (
    <AuthLayout
      title="Create your Argomart account"
      subtitle="Farmers and buyers use one account. Store staff accounts are created by an Argomart administrator, not from this page."
      footer="By creating an account you agree that this is a development build; policies are not final yet."
    >
      {!isSupabaseConfigured() && (
        <Alert variant="info" className="mb-5">
          Account creation is not connected yet. Add your Supabase project URL and anon key to{' '}
          <code className="font-mono text-xs">.env.local</code>, then restart the app.
        </Alert>
      )}
      <SignupForm />
    </AuthLayout>
  )
}
