import Link from 'next/link'
export default function EmptyState({ title, hint, clear }: { title: string; hint: string; clear: string }) {
  return <div className="mt-6 rounded-[20px] bg-white px-6 py-14 text-center shadow-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf2e8] text-2xl">🌿</div><h2 className="mt-4 text-xl font-bold text-[#14261a]">{title}</h2><p className="mt-2 text-[#4f5f53]">{hint}</p><Link href="/app/marketplace" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#1f6b3f] px-6 text-xs font-bold uppercase text-white">{clear}</Link></div>
}
