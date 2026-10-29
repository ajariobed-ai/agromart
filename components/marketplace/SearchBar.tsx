'use client'
import { useRouter, useSearchParams } from 'next/navigation'
export default function SearchBar({ label, placeholder }: { label: string; placeholder: string }) {
  const router = useRouter(), params = useSearchParams()
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const next = new URLSearchParams(params.toString()); next.delete('cursor')
    const value = new FormData(event.currentTarget).get('q')?.toString().trim() ?? ''
    if (value) next.set('q', value); else next.delete('q')
    router.push(`/app/marketplace${next.size ? `?${next}` : ''}`)
  }
  return <form onSubmit={submit} role="search" className="mt-5 flex gap-2"><label htmlFor="market-search" className="sr-only">{label}</label><input id="market-search" name="q" defaultValue={params.get('q') ?? ''} placeholder={placeholder} className="min-h-12 min-w-0 flex-1 rounded-full bg-white px-5 text-base shadow-sm outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-[#1f6b3f]"/><button className="min-h-12 rounded-full bg-[#1f6b3f] px-6 text-sm font-bold uppercase text-white">{label}</button></form>
}
