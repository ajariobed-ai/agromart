import type { ListingCategory } from '@/lib/marketplace'

const colors: Record<ListingCategory, { bg: string; fg: string }> = {
  vegetables: { bg: '#e1f0d9', fg: '#4f8b45' }, tubers: { bg: '#f4e7d4', fg: '#9a6538' },
  grains: { bg: '#f7edc8', fg: '#bd8d21' }, fruits: { bg: '#f8dfd8', fg: '#d66b43' },
  fertilizer: { bg: '#e4edd7', fg: '#487548' }, other: { bg: '#e3ebdf', fg: '#66805e' },
}

export default function CategoryIllustration({ category, className = '' }: { category: ListingCategory; className?: string }) {
  const { bg, fg } = colors[category] ?? colors.other
  return <div aria-hidden="true" className={`flex items-center justify-center overflow-hidden ${className}`} style={{ background: bg }}>
    <svg viewBox="0 0 160 120" className="h-full w-full" role="presentation">
      <ellipse cx="80" cy="104" rx="50" ry="7" fill="#183d28" opacity=".12" />
      {category === 'vegetables' && <><path d="M47 76c0-22 17-34 33-34s33 12 33 34c0 15-13 23-33 23S47 91 47 76Z" fill={fg}/><path d="M77 42c-1-14-10-19-23-19 3 11 10 17 23 19Zm5 0c4-13 14-18 26-16-6 10-14 15-26 16Z" fill="#78a955"/><path d="M63 63c10 7 24 7 34 0" fill="none" stroke="#a8cc79" strokeWidth="4" strokeLinecap="round"/></>}
      {category === 'tubers' && <><path d="M48 57c7-16 22-21 34-13 15-8 31 1 31 17 0 18-16 37-34 37S45 78 48 57Z" fill={fg}/><path d="M62 49c10 4 15 17 11 30m19-32c-8 8-9 19-4 29" fill="none" stroke="#d6a66f" strokeWidth="4" strokeLinecap="round"/></>}
      {category === 'grains' && <><path d="M80 94V30m0 29c-21-3-30-13-30-27 18 1 28 10 30 27Zm0 14c20-2 30-12 30-25-18 0-28 9-30 25Zm0-26c17-3 24-12 23-23-14 2-22 10-23 23Z" fill="none" stroke={fg} strokeWidth="8" strokeLinecap="round"/><path d="M60 92h40" stroke="#aa8740" strokeWidth="5" strokeLinecap="round"/></>}
      {category === 'fruits' && <><circle cx="65" cy="65" r="23" fill={fg}/><circle cx="96" cy="70" r="21" fill="#ecaa42"/><path d="M64 41c-1-12 7-17 18-18-2 10-8 16-18 18Zm31 8c2-12 11-16 21-14-4 9-11 14-21 14Z" fill="#648b43"/><path d="M61 64c6-6 11-8 17-8" stroke="#f2a08a" strokeWidth="4" strokeLinecap="round"/></>}
      {category === 'fertilizer' && <><path d="m54 39 10-9h32l10 9 8 53c1 7-5 11-12 11H58c-7 0-13-4-12-11l8-53Z" fill="#d6c9a6" stroke="#9e906f" strokeWidth="3"/><path d="m54 45 55 0 2 16-59 0 2-16Z" fill={fg}/><path d="M68 32h24" stroke="#988c6c" strokeWidth="5" strokeLinecap="round"/><path d="M72 74h18" stroke="#918463" strokeWidth="4" strokeLinecap="round"/></>}
      {category === 'other' && <><path d="M48 77c0-19 15-34 32-34s32 15 32 34v15H48V77Z" fill={fg}/><path d="M80 42c-8-10-5-20 3-27 9 8 10 17 3 27" fill="#86a76a"/><path d="M59 72h42" stroke="#a7c58c" strokeWidth="4" strokeLinecap="round"/></>}
    </svg>
  </div>
}
