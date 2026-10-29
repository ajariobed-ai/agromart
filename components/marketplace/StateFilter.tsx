'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { NIGERIAN_STATES } from '@/lib/nigeria-states'
export default function StateFilter({ label, allLabel }: { label: string; allLabel: string }) {
  const router = useRouter(), params = useSearchParams()
  return <label className="flex items-center gap-2 text-sm font-semibold text-[#4f5f53]">{label}<select aria-label={label} value={params.get('state') ?? ''} onChange={e => { const next = new URLSearchParams(params.toString()); next.delete('cursor'); if (e.target.value) next.set('state', e.target.value); else next.delete('state'); router.push(`/app/marketplace${next.size ? `?${next}` : ''}`) }} className="min-h-11 max-w-44 rounded-full bg-white px-4 text-sm text-[#14261a] shadow-sm"> <option value="">{allLabel}</option>{NIGERIAN_STATES.map(state => <option key={state}>{state}</option>)}</select></label>
}
