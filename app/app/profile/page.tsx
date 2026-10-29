import type { Metadata } from 'next'
import ProfileForm from '@/components/auth/ProfileForm'
import Alert from '@/components/ui/Alert'
import { requireProfile } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'Your profile — Argomart',
}

export default async function ProfilePage() {
  const { profile, user } = await requireProfile('/app/profile')

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
        Account
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
        Your profile
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        Keep your name and phone number up to date. Store staff use the phone number to
        reach you about pickup once reservations are available.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-gray-500">Email</dt>
            <dd className="mt-1 break-all text-gray-900">
              {profile.email ?? user.email ?? 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-gray-500">Account type</dt>
            <dd className="mt-1 text-gray-900">
              {profile.role === 'owner'
                ? 'Store owner'
                : profile.role === 'staff'
                  ? 'Store staff'
                  : 'Farmer'}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-gray-500">
          Your email, role and store assignment cannot be changed here. Email changes need
          Neon Auth confirmation; roles and store assignments are handled by an
          administrator.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <ProfileForm
          mode="edit"
          initialFullName={profile.full_name}
          initialPhone={profile.phone ?? ''}
          initialState={profile.state ?? ''}
        />
      </div>

      <Alert variant="info" className="mt-6">
        Phone-number sign-in is not available yet. Your phone number is stored on your
        profile, but email and password remain the only way to log in.
      </Alert>
    </div>
  )
}
