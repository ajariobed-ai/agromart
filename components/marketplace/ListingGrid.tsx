'use client'
import { useState, useTransition } from 'react'
import ListingCard, { type FeedListing } from './ListingCard'
import ListingSkeleton from './ListingSkeleton'
import { loadMoreListings, type ListingCursor, type ListingFilters } from '@/src/server/actions'
export default function ListingGrid({ initial, userId, filters, initialCursor, labels }: { initial: FeedListing[]; userId: string; filters: ListingFilters; initialCursor: ListingCursor | null; labels: { yourListing: string; buy: string; loadMore: string; failed: string; retry: string } }) {
  const [items, setItems] = useState(initial), [cursor, setCursor] = useState(initialCursor), [error, setError] = useState(false), [pending, startTransition] = useTransition()
  function more() { if (!cursor || pending) return; setError(false); startTransition(async () => { try { const rows = await loadMoreListings(filters, cursor); setItems(current => [...current, ...rows.slice(0, 12)]); setCursor(rows.length > 12 ? { createdAt: rows[11].createdAt.toISOString(), id: rows[11].id } : null) } catch { setError(true) } }) }
  return <><ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{items.map(item => <li key={item.id}><ListingCard listing={item} userId={userId} labels={labels}/></li>)}</ul>{pending && <ListingSkeleton/>}{error && <p role="alert" className="mt-5 text-center text-sm text-red-700">{labels.failed} <button onClick={more} className="font-bold underline">{labels.retry}</button></p>}{cursor && !pending && <div className="mt-8 text-center"><button onClick={more} className="min-h-12 rounded-full bg-[#1f6b3f] px-7 text-xs font-bold uppercase text-white">{labels.loadMore}</button></div>}</>
}
