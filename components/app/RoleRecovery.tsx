import Link from 'next/link'
import Logo from '@/components/Logo'
import Alert from '@/components/ui/Alert'
import { signOutAction } from '@/lib/auth/actions'

/**
 * Shown when a profile has a role the app does not recognise. It deliberately
 * offers no way to self-assign a role: the only path is support.
 */
export default function RoleRecovery() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex rounded-lg" aria-label="Argomart home">
          <Logo />
        </Link>
        <h1 className="mt-6 text-xl font-bold text-gray-900">
          We could not confirm your account role
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Your profile does not have a valid farmer, staff or owner role, so the dashboard cannot
          open. This is not something you can change yourself.
        </p>

        <Alert variant="warning" className="mt-5">
          Contact Argomart support and quote the email address on your account. An
          administrator will review the profile.
        </Alert>

        <form action={signOutAction} className="mt-6">
          <button
            type="submit"
            className="w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  )
}
