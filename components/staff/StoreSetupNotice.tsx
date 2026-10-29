import Link from 'next/link'
import Alert from '@/components/ui/Alert'

/**
 * Staff accounts are assigned to a store by an administrator. This screen is
 * shown instead of the dashboard when that assignment is missing; there is
 * deliberately no store picker, because a staff member must never choose the
 * store they manage.
 */
export default function StoreSetupNotice() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Staff account
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
          No store is linked to your account yet
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Your account has the staff role, but store management stays locked until an
          Argomart administrator links it to a store. You cannot choose a store from this
          screen, and no products can be changed yet.
        </p>

        <Alert variant="info" className="mt-5">
          Ask an administrator to set <code className="font-mono text-xs">store_id</code>{' '}
          on your profile in the Supabase dashboard. Once that is done, sign out and log
          in again.
        </Alert>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/app"
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Back to dashboard
          </Link>
          <Link
            href="/app/catalogue"
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Browse stock
          </Link>
        </div>
      </div>
    </div>
  )
}
