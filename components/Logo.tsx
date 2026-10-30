import React from 'react'

type LogoProps = {
  /** Renders the smaller variant used in the footer. */
  compact?: boolean
  className?: string
  variant?: 'light' | 'dark'
}

/**
 * Argomart wordmark. The sprout mark is an original inline SVG so no
 * third-party or unlicensed logo assets are needed.
 */
export default function Logo({
  compact = false,
  className = '',
  variant = 'dark',
}: LogoProps) {
  const isLight = variant === 'light'

  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <span
        className={`flex items-center justify-center rounded-xl text-white ${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } ${isLight ? 'bg-white/15' : 'bg-brand-600'}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={compact ? 'h-5 w-5' : 'h-6 w-6'}
        >
          {/* Stem */}
          <path d="M12 21v-8" />
          {/* Left leaf */}
          <path d="M12 13c-3.5 0-6-2.4-6-5.6C9.5 7.4 12 9.8 12 13Z" />
          {/* Right leaf */}
          <path d="M12 13c3.5 0 6-2.4 6-5.6C14.5 7.4 12 9.8 12 13Z" />
          {/* Soil line */}
          <path d="M6 21h12" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight ${
            isLight ? 'text-white' : 'text-gray-900'
          } ${compact ? 'text-lg' : 'text-xl'}`}
        >
          Argomart
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              isLight ? 'text-stone-300' : 'text-brand-700'
            }`}
          >
            Agricultural market
          </span>
        )}
      </span>
    </span>
  )
}
