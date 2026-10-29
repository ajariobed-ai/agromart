import Link from 'next/link'
import Logo from '@/components/Logo'
import Alert from '@/components/ui/Alert'

/** Shown until the app is configured for the Neon development branch. */
export default function SetupNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex rounded-lg" aria-label="Argomart home">
          <Logo />
        </Link>
        <h1 className="mt-6 text-xl font-bold text-gray-900">Neon is not connected yet</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {compact
            ? 'Connect Neon Auth and the development database branch to use your dashboard.'
            : 'Account and marketplace features need Neon Auth and a development database branch.'}
        </p>
        <Alert variant="info" className="mt-5">
          <ol className="list-decimal space-y-1 pl-4">
            <li>
              Add <code className="font-mono text-xs">NEON_AUTH_BASE_URL</code>,{' '}
              <code className="font-mono text-xs">NEON_AUTH_COOKIE_SECRET</code>,{' '}
              <code className="font-mono text-xs">DATABASE_URL</code> and{' '}
              <code className="font-mono text-xs">DATABASE_URL_UNPOOLED</code> to{' '}
              <code className="font-mono text-xs">.env.local</code>.
            </li>
            <li>Keep both database URLs on the same development branch.</li>
            <li>
              Run <code className="font-mono text-xs">npm run db:migrate</code> and{' '}
              <code className="font-mono text-xs">npm run db:seed</code>.
            </li>
            <li>Restart the dev server.</li>
          </ol>
        </Alert>
        <p className="mt-5 text-xs text-gray-500">
          Keep local setup on the development branch. The main Neon branch is not used here.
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
