import Link from 'next/link'
import { redirect } from 'next/navigation'
import Alert from '@/components/ui/Alert'
import { requireProfile } from '@/lib/auth/session'
import { navigationForRole } from '@/lib/navigation'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const { profile } = await requireProfile('/app')

  if (profile.role === 'staff') {
    redirect('/app/staff')
  }

  const params = await searchParams
  const errorValue = Array.isArray(params.error) ? params.error[0] : params.error
  const items = navigationForRole(profile.role).filter((item) => item.href !== '/app')

  return (
    <div>
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Farmer dashboard
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Welcome, {profile.full_name.split(' ')[0]}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
          Check what a partner store has in stock before you travel. Your account is a
          farmer account; no other permissions are attached to it.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/app/catalogue"
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            Browse store stock
          </Link>
          <Link
            href="/app/profile"
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            View profile
          </Link>
        </div>
      </div>

      {errorValue === 'staff-only' && (
        <Alert variant="error" className="mt-6">
          Store management is only available to staff accounts. Your farmer account
          cannot access it.
        </Alert>
      )}

      <h2 className="mt-8 text-lg font-bold text-gray-900">Your shortcuts</h2>
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/40"
            >
              <span className="text-base font-bold text-gray-900">{item.label}</span>
              <span className="mt-1 text-sm leading-relaxed text-gray-600">
                {item.description}
              </span>
              <span className="mt-3 text-sm font-semibold text-brand-700">Open →</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-bold text-gray-900">Not available yet</h2>
        <p className="mt-1 text-sm leading-relaxed text-gray-600">
          Reservations, deposits, produce checkout and seller payouts belong to later
          steps. Nothing on this dashboard creates a hold or a payment.
        </p>
      </div>
    </div>
  )
}
