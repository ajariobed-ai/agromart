import { redirect } from 'next/navigation'

export default async function LegacyCataloguePage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const q = (await searchParams).q
  const query = Array.isArray(q) ? q[0] : q
  redirect(query ? `/app/marketplace?q=${encodeURIComponent(query)}` : '/app/marketplace')
}
