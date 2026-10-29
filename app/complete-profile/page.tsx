import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Logo from '@/components/Logo'
import Alert from '@/components/ui/Alert'
import ProfileForm from '@/components/auth/ProfileForm'
import { signOutAction } from '@/lib/auth/actions'
import { getCurrentProfile, isUserRole, requireUser } from '@/lib/auth/session'
import { isNigerianState } from '@/lib/nigeria-states'

export const metadata: Metadata = {
  title: 'Complete your profile — Argomart',
}

export default async function CompleteProfilePage() {
  const user = await requireUser('/complete-profile')
  const profile = await getCurrentProfile()

  if (profile && profile.full_name.trim() && isUserRole(profile.role)) {
    redirect('/app')
  }

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : ''
  const metadataPhone =
    typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : ''
  const metadataState =
    typeof user.user_metadata?.state === 'string' && isNigerianState(user.user_metadata.state)
      ? user.user_metadata.state
      : ''

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center rounded-lg" aria-label="Argomart home">
            <Logo compact />
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
          Finish setting up your account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          We need your name before you can use the dashboard. Your email
          {user.email ? ` (${user.email})` : ''} is fixed to the account and cannot be
          changed here.
        </p>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <ProfileForm
            mode="complete"
            initialFullName={profile?.full_name || metadataName}
            initialPhone={profile?.phone || metadataPhone}
            initialState={profile?.state || metadataState}
          />
        </div>

        <Alert variant="info" className="mt-6">
          Your account is a farmer account. Store staff access can only be granted by an
          Argomart administrator; it cannot be requested from this screen.
        </Alert>
      </main>
    </div>
  )
}
