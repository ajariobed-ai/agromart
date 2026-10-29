import Image from 'next/image'
import Link from 'next/link'
import CategoryIllustration from './CategoryIllustration'
import { formatKobo } from '@/lib/format'
import type { ListingCategory } from '@/lib/marketplace'
export type FeedListing = { id: string; title: string; category: ListingCategory; quantityText: string; priceKobo: string; state: string; photoUrl: string | null; createdAt: Date; sellerId: string; sellerName: string }
export default function ListingCard({ listing, userId, labels }: { listing: FeedListing; userId: string; labels: { yourListing: string; buy: string } }) {
  return <article className="overflow-hidden rounded-[20px] bg-white p-3 shadow-[0_8px_28px_rgba(20,38,26,.07)]"><Link href={`/app/marketplace/${listing.id}`} className="block"><div className="relative h-44 overflow-hidden rounded-2xl">{listing.photoUrl ? <Image src={listing.photoUrl} alt={listing.title} fill sizes="(max-width: 640px) 50vw, 320px" className="object-cover"/> : <CategoryIllustration category={listing.category} className="h-full w-full"/>}</div></Link><div className="px-2 pb-2 pt-4"><h3 className="line-clamp-1 text-lg font-bold text-[#14261a]">{listing.title}</h3><p className="mt-1 text-sm text-[#4f5f53]">{listing.quantityText} · {listing.state}</p><p className="mt-3 text-xl font-extrabold text-[#14261a]">{formatKobo(listing.priceKobo)}</p><div className="mt-3">{listing.sellerId === userId ? <span className="inline-flex min-h-11 items-center rounded-full bg-[#edf2e8] px-4 text-xs font-bold uppercase text-[#1f6b3f]">{labels.yourListing}</span> : <Link href={`/app/marketplace/${listing.id}`} className="inline-flex min-h-11 items-center rounded-full bg-[#1f6b3f] px-5 text-xs font-bold uppercase text-white">{labels.buy}</Link>}</div></div></article>
}
