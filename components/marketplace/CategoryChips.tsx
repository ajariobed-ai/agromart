'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { ListingCategory } from '@/lib/marketplace'
const categories: ListingCategory[] = ['vegetables','tubers','grains','fruits','fertilizer','other']
export default function CategoryChips({ labels }: { labels: Record<ListingCategory | 'all', string> }) {
  const params = useSearchParams(), selected = params.get('category') ?? 'all'
  return <div className="-mx-4 mt-5 overflow-x-auto px-4 pb-2"><nav aria-label="Categories" className="flex w-max gap-2">{(['all', ...categories] as const).map(category => { const next = new URLSearchParams(params.toString()); next.delete('cursor'); if (category === 'all') next.delete('category'); else next.set('category', category); return <Link key={category} href={`/app/marketplace${next.size ? `?${next}` : ''}`} className={`inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold ${selected === category ? 'bg-[#1f6b3f] text-white' : 'bg-white text-[#14261a] shadow-sm'}`}>{labels[category]}</Link> })}</nav></div>
}
