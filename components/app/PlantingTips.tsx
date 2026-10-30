'use client'

import { useCallback, useState } from 'react'
import Modal from '@/components/Modal'
import {
  AGRO_ZONE_LABELS,
  getAgroZoneForState,
  getInitialPlantingTipIndex,
  getPlantingAdvice,
  monthName,
  PLANTING_TIPS,
} from '@/lib/planting-tips'
import { dismissPlantingTips } from '@/src/server/planting-tips-actions'

export default function PlantingTips({ state, month, show }: { state: string; month: number; show: boolean }) {
  const zone = getAgroZoneForState(state)
  const [selectedIndex, setSelectedIndex] = useState(() => getInitialPlantingTipIndex(zone, month))
  const [dismissed, setDismissed] = useState(false)
  const crop = PLANTING_TIPS[selectedIndex]
  const advice = getPlantingAdvice(crop.id, zone, month)
  const title = zone ? `${state} · ${AGRO_ZONE_LABELS[zone]}` : 'General Nigeria guidance'

  const handleClose = useCallback(() => {
    setDismissed(true)
    void dismissPlantingTips().catch(() => undefined)
  }, [])

  if (!show || dismissed || !advice) return null

  return (
    <Modal
      title="Planting-season tips"
      description={`Crop guidance for ${title} · ${monthName(month)}. Use local rainfall and extension advice to guide planting.`}
      closeLabel="Cancel"
      onClose={handleClose}
      wide
    >
      <div aria-live="polite" aria-atomic="true" key={crop.id}>
        <div className="flex flex-wrap items-center gap-2">
          {advice.inWindow === true ? (
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-900">Typical planting window</span>
          ) : advice.inWindow === false ? (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">Prepare for the next window · {advice.nextMonth}</span>
          ) : (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">General seasonal guidance</span>
          )}
          <h3 className="text-base font-bold text-gray-900">{advice.crop.name}</h3>
        </div>

        <p className="mt-4 text-sm leading-6 text-gray-700 sm:text-base">{advice.advice}</p>
        {advice.inWindow !== true && <p className="mt-3 text-sm leading-6 text-gray-700">{advice.crop.careTip}</p>}

        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950 sm:text-sm">
          These are broad regional guides, not a live weather forecast. Planting windows can vary within a state and from year to year. Check that rains are established and follow local extension advice.
        </p>
        {!zone && <p className="mt-3 text-sm text-gray-700">Your profile state could not be matched to a zone. Update your state in your profile for regional tips.</p>}

        <div className="mt-5 border-t border-gray-100 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-gray-600">Sources</h4>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {advice.crop.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => setSelectedIndex((index) => Math.max(0, index - 1))}
          disabled={selectedIndex === 0}
          className="min-h-11 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <p className="text-sm font-medium tabular-nums text-gray-600">{selectedIndex + 1} / {PLANTING_TIPS.length}</p>
        <button
          type="button"
          onClick={() => setSelectedIndex((index) => Math.min(PLANTING_TIPS.length - 1, index + 1))}
          disabled={selectedIndex === PLANTING_TIPS.length - 1}
          className="min-h-11 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </Modal>
  )
}
