'use client'

import { useEffect, useRef, useState } from 'react'

const DURATION = 700 // ms

/**
 * Animates a numeric string from 0 to `value` on mount using requestAnimationFrame.
 * Non-numeric values (e.g. "—", "High") are rendered as-is with no animation.
 * Respects `prefers-reduced-motion`: instantly shows the final value.
 */
export function CountUp({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  const numeric = parseFloat(value)
  const isNumeric = value !== '—' && value !== '' && !Number.isNaN(numeric)
  // Preserve original decimal precision (e.g. "7.5" → 1 decimal)
  const decimalPlaces =
    isNumeric && value.includes('.') ? value.split('.')[1].length : 0

  const [displayed, setDisplayed] = useState(isNumeric ? '0' : value)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isNumeric) {
      setDisplayed(value)
      return
    }
    // Skip animation for users who prefer reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(value)
      return
    }

    let startTime: number | null = null

    function animate(timestamp: number) {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / DURATION, 1)
      // Ease-out cubic — starts fast, decelerates at the end
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = numeric * eased
      setDisplayed(
        decimalPlaces > 0
          ? current.toFixed(decimalPlaces)
          : String(Math.round(current)),
      )
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        // Ensure exact final string (no rounding artefacts)
        setDisplayed(value)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [value, isNumeric, numeric, decimalPlaces])

  // The animated number would spam assistive tech with every frame, so hide
  // the visual span from AT and expose the final value once via sr-only text.
  return (
    <span className={className}>
      <span aria-hidden="true">{displayed}</span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
