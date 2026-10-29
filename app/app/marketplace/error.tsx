'use client'
import { useSyncExternalStore } from 'react'
import { marketplaceTranslations } from '@/lib/marketplace-translations'
function subscribe() { return () => {} }
function getLanguage() { return document.cookie.includes('agromart_lang=pidgin') ? 'pcm' : 'en' }
function getServerLanguage() { return 'en' as const }
export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) { const lang = useSyncExternalStore(subscribe, getLanguage, getServerLanguage); const t = marketplaceTranslations[lang]; return <div role="alert" className="rounded-2xl bg-white p-8 text-center"><h2 className="text-xl font-bold text-[#14261a]">{t.loadErrorTitle}</h2><p className="mt-2 text-[#4f5f53]">{t.failed}</p><button onClick={retry} className="mt-4 min-h-12 rounded-full bg-[#1f6b3f] px-6 text-sm font-bold uppercase text-white">{t.retry}</button></div> }
