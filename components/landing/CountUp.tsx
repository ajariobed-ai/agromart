'use client'

import { useEffect, useRef, useState } from 'react'

type CountUpProps = {
  end: number
  durationMs?: number
  prefix?: string
  suffix?: string
  className?: string
}

export default function CountUp({
  end,
  durationMs = 1400,
  prefix = '',
  suffix = '',
  className = '',
}: CountUpProps) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setCount(end)
      return
    }

    const currentRef = ref.current
    if (!currentRef) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          let startTime: number | null = null

          const step = (timestamp: number) => {
            if (!startTime) startTime = timestamp
            const progress = Math.min((timestamp - startTime) / durationMs, 1)
            // Ease out cubic
            const easedProgress = 1 - Math.pow(1 - progress, 3)
            setCount(Math.floor(easedProgress * end))

            if (progress < 1) {
              window.requestAnimationFrame(step)
            } else {
              setCount(end)
            }
          }

          window.requestAnimationFrame(step)
          observer.unobserve(currentRef)
        }
      },
      { threshold: 0.2 }
    )

    observer.observe(currentRef)

    return () => {
      observer.disconnect()
    }
  }, [end, durationMs])

  return (
    <span ref={ref} className={className}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  )
}
