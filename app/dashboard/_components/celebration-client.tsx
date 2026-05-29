'use client'

import { useEffect, useState } from 'react'
import { todayIST } from '@/lib/date'

// Predefined confetti pieces: varied positions, delays, sizes
// Alternates between accent (lime) and white to match app palette
const PIECES = [
  { left: '5%',  delay: 0,   color: '#c8ff00', size: 8 },
  { left: '15%', delay: 120, color: '#ffffff', size: 6 },
  { left: '26%', delay: 60,  color: '#c8ff00', size: 7 },
  { left: '38%', delay: 200, color: '#ffffff', size: 5 },
  { left: '50%', delay: 80,  color: '#c8ff00', size: 8 },
  { left: '62%', delay: 160, color: '#ffffff', size: 6 },
  { left: '74%', delay: 30,  color: '#c8ff00', size: 5 },
  { left: '86%', delay: 240, color: '#ffffff', size: 7 },
  { left: '20%', delay: 300, color: '#c8ff00', size: 5 },
  { left: '45%', delay: 140, color: '#ffffff', size: 6 },
  { left: '70%', delay: 220, color: '#c8ff00', size: 7 },
  { left: '93%', delay: 100, color: '#ffffff', size: 5 },
] as const

/**
 * Wraps the CelebrationBanner content. On first render each day, fires a
 * one-shot CSS confetti burst. Subsequent renders (refresh, re-navigation)
 * show the banner without confetti so it doesn't replay every time.
 *
 * Skipped entirely if the user prefers reduced motion.
 */
export function CelebrationClient({ children }: { children: React.ReactNode }) {
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const key = `celebration-${todayIST()}`
    if (!localStorage.getItem(key)) {
      setShowConfetti(true)
      localStorage.setItem(key, '1')
    }
  }, [])

  return (
    <div className="relative">
      {showConfetti && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
          style={{ zIndex: 10 }}
        >
          {PIECES.map((p, i) => (
            <span
              key={i}
              className="absolute rounded-sm animate-confetti-fall"
              style={{
                left: p.left,
                top: '-2px',
                width: p.size,
                height: p.size,
                background: p.color,
                animationDelay: `${p.delay}ms`,
              }}
            />
          ))}
        </div>
      )}
      {children}
    </div>
  )
}
