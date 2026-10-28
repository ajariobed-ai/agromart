'use client'

import React, { useEffect, useRef } from 'react'

type ModalProps = {
  title: string
  description: string
  onClose: () => void
  /** Optional small badge shown next to the title, e.g. "Placeholder". */
  badge?: string
}

/**
 * Minimal accessible modal: closes on Escape or backdrop click, traps the
 * initial focus on the close button and restores focus on unmount.
 */
export default function Modal({ title, description, onClose, badge }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus()
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-fadeIn"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="modal-title" className="text-lg font-bold text-gray-900">
            {title}
          </h2>
          {badge && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {badge}
            </span>
          )}
        </div>
        <p id="modal-description" className="mt-2 text-sm leading-relaxed text-gray-600">
          {description}
        </p>
        <div className="mt-6 flex justify-end">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
