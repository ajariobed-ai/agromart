import Link from 'next/link'
import Logo from '@/components/Logo'
import Alert from '@/components/ui/Alert'

/**
 * Shown instead of a crash when the Supabase project has not been connected.
 * It never hints at secrets — only the two public variables are named.
 */
export default function SetupNotice({
  compact = false,
}: {
  compact?: boolean
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex rounded-lg" aria-label="Argomart home">
          <Logo />
        </Link>
        <h1 className="mt-6 text-xl font-bold text-gray-900">
          Supabase is not connected yet
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {compact
            ? 'This area needs the database and authentication project before it can load.'
            : 'The account and stock features need a Supabase project. The landing page still works without it.'}
        </p>
        <Alert variant="info" className="mt-5">
          <ol className="list-decimal space-y-1 pl-4">
            <li>
              Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
              <code className="font-mono text-xs">.env.local</code>.
            </li>
            <li>Restart the dev server.</li>
            <li>
              Apply the SQL in <code className="font-mono text-xs">supabase/migrations</code>.
            </li>
          </ol>
        </Alert>
        <p className="mt-5 text-xs text-gray-500">
          Full setup steps are in the README section “Database setup”.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
        >
          Back to the landing page
        </Link>
      </div>
    </div>
  )
}
