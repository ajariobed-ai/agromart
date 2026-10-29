import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AuthLayout from '@/components/auth/AuthLayout'
import SignupForm from '@/components/auth/SignupForm'
import Alert from '@/components/ui/Alert'
import { getNeonAuth, isNeonAuthConfigured } from '@/src/server/auth'

export const metadata: Metadata = {
  title: 'Create an account — Argomart',
}

export default async function SignupPage() {
  const neonConfigured = isNeonAuthConfigured()
  if (neonConfigured) {
    const { data } = await getNeonAuth().getSession()
    if (data?.user) redirect('/app')
  }

  return (
    <AuthLayout
      title="Create your Argomart account"
      subtitle="Farmers and buyers use one account. Store staff accounts are created by an Argomart administrator, not from this page."
      footer="By creating an account you agree that this is a development build; policies are not final yet."
    >
      {!neonConfigured && (
        <Alert variant="info" className="mb-5">
          Account creation is not connected yet. Add the Neon Auth URL and a cookie secret of at least 32 characters to{' '}
          <code className="font-mono text-xs">.env.local</code>, then restart the app.
        </Alert>
      )}
      <SignupForm />
    </AuthLayout>
  )
}
