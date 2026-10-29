import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AuthLayout from '@/components/auth/AuthLayout'
import LoginForm from '@/components/auth/LoginForm'
import Alert from '@/components/ui/Alert'
import { safeNextPath } from '@/lib/auth/redirect'
import { getNeonAuth, isNeonAuthConfigured } from '@/src/server/auth'

export const metadata: Metadata = {
  title: 'Log in — Argomart',
}

const notices: Record<string, string> = {
  'link-expired':
    'That confirmation link is invalid or has expired. Try logging in, or create the account again if it was never confirmed.',
  'not-configured':
    'Neon Auth is not connected yet, so sign-in cannot complete.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}) {
  const params = await searchParams
  const nextValue = Array.isArray(params.next) ? params.next[0] : params.next
  const errorValue = Array.isArray(params.error) ? params.error[0] : params.error
  const nextPath = safeNextPath(nextValue)

  const neonConfigured = isNeonAuthConfigured()
  if (neonConfigured) {
    const { data } = await getNeonAuth().getSession()
    if (data?.user) redirect(nextPath)
  }

  return (
    <AuthLayout
      title="Log in"
      subtitle="Use the email address and password you signed up with. Phone/SMS login is not available yet."
      footer="Sessions expire for your security. If that happens, log in again."
    >
      {!neonConfigured && (
        <Alert variant="info" className="mb-5">
          Login is not connected yet. Add the Neon Auth URL and a cookie secret of at least 32 characters to{' '}
          <code className="font-mono text-xs">.env.local</code>, then restart the app.
        </Alert>
      )}
      <LoginForm
        nextPath={nextPath}
        notice={errorValue ? notices[errorValue] : undefined}
      />
    </AuthLayout>
  )
}
