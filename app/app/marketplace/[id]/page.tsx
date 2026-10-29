import { getCurrentUser } from '@/src/server/auth'
import { marketplaceTranslations } from '@/lib/marketplace-translations'
export default async function ListingDetailPlaceholder() { const user = await getCurrentUser(); const language = user.profile.language === 'pcm' ? 'pcm' : 'en'; return <div className="rounded-2xl bg-white p-8"><h1 className="text-2xl font-bold text-[#14261a]">{marketplaceTranslations[language].comingNext}</h1></div> }
