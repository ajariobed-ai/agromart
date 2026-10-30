import type { Metadata } from 'next'
import { Suspense } from 'react'
import { listActiveListings } from '@/src/server/actions'
import { getCurrentUser } from '@/src/server/auth'
import type { ListingCategory } from '@/lib/marketplace'
import { marketplaceTranslations } from '@/lib/marketplace-translations'
import SearchBar from '@/components/marketplace/SearchBar'
import CategoryChips from '@/components/marketplace/CategoryChips'
import StateFilter from '@/components/marketplace/StateFilter'
import FeaturedListing from '@/components/marketplace/FeaturedListing'
import ListingGrid from '@/components/marketplace/ListingGrid'
import EmptyState from '@/components/marketplace/EmptyState'
import ListingSkeleton from '@/components/marketplace/ListingSkeleton'
import { OrderCartProvider } from '@/components/marketplace/OrderCart'

export const metadata: Metadata = { title: 'Marketplace — Argomart' }
type Query = { q?: string | string[]; category?: string | string[]; state?: string | string[]; cursor?: string | string[] }
const first = (v: string | string[] | undefined) => Array.isArray(v) ? v[0] : v
const categories = ['vegetables', 'tubers', 'grains', 'fruits', 'fertilizer', 'other'] as const

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<Query> }) {
  const p = await searchParams, q = first(p.q) ?? '', rawCategory = first(p.category), state = first(p.state) ?? ''
  const category: ListingCategory | undefined = categories.includes(rawCategory as ListingCategory) ? rawCategory as ListingCategory : undefined
  const filters = { q, category, state }
  return <Suspense fallback={<ListingSkeleton/>}><MarketplaceContent filters={filters}/></Suspense>
}

async function MarketplaceContent({ filters }: { filters: { q: string; category?: ListingCategory; state: string } }) {
  const [current, rows] = await Promise.all([getCurrentUser(), listActiveListings(filters, undefined, 14)])
  const hasMore = rows.length > 13
  const pageRows = rows.slice(0, 13)
  const featured = pageRows[0]
  const gridRows = featured ? pageRows.slice(1) : []
  const cursor = hasMore && gridRows.length ? { createdAt: gridRows[gridRows.length - 1].createdAt.toISOString(), id: gridRows[gridRows.length - 1].id } : null
  const language = current.profile.language === 'pcm' ? 'pcm' : 'en'
  const t = marketplaceTranslations[language]
  const categoryLabels = { all: t.all, vegetables: t.vegetables, tubers: t.tubers, grains: t.grains, fruits: t.fruits, fertilizer: t.fertilizer, other: t.other }
  const cardLabels = { yourListing: t.yourListing, add: t.addToOrder, remove: t.removeFromOrder, added: t.added, soldOut: t.soldOut, increase: t.increaseQuantity, demo: t.demo, priceReference: t.priceReference }
  return <OrderCartProvider labels={{add:t.addToOrder,remove:t.removeFromOrder,added:t.added,review:t.reviewOrder,items:t.items,failed:t.orderFailed}}><div className="mx-auto max-w-6xl"><header><p className="text-sm font-bold uppercase tracking-wider text-[#1f6b3f]">Argomart</p><h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight text-[#14261a] sm:text-5xl">{t.headline}</h1><SearchBar label={t.search} placeholder={t.searchPlaceholder}/><CategoryChips labels={categoryLabels}/></header>{featured ? <FeaturedListing listing={featured} userId={current.user.id} labels={{...cardLabels, featured:t.featured,newToday:t.newToday}}/> : null}<div className="mt-9 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-extrabold text-[#14261a]">{t.latest}</h2><StateFilter label={t.filterState} allLabel={t.allStates}/></div>{gridRows.length ? <ListingGrid initial={gridRows} userId={current.user.id} filters={filters} initialCursor={cursor} labels={{...cardLabels,loadMore:t.loadMore,failed:t.failed,retry:t.retry}}/> : <EmptyState title={t.noListings} hint={t.noListingsHint} clear={t.clear}/>}</div></OrderCartProvider>
}
