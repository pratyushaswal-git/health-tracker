'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

/**
 * In-app splash overlay shown on a cold/full page load (first open or hard
 * refresh — NOT client-side navigation, since the root layout persists). Shows
 * the logo, the app name, and a progress bar that fills as the page loads, then
 * fades out once the document is ready.
 *
 * Rendered server-side into the initial HTML so it appears instantly with no
 * flash of unstyled content. Respects prefers-reduced-motion (no animation,
 * dismisses immediately).
 */
export function SplashScreen() {
  const [progress, setProgress] = useState(8)
  const [fading, setFading] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const timers: ReturnType<typeof setTimeout>[] = []

    // Creep the bar toward 90% while the page finishes loading.
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const p = Math.min(90, 8 + (elapsed / 900) * 82)
      setProgress(p)
      if (p < 90) raf = requestAnimationFrame(tick)
    }

    const finish = () => {
      setProgress(100)
      timers.push(setTimeout(() => setFading(true), reduce ? 0 : 150))
      timers.push(setTimeout(() => setGone(true), reduce ? 0 : 650))
    }

    if (reduce) {
      finish()
    } else {
      raf = requestAnimationFrame(tick)
      if (document.readyState === 'complete') {
        timers.push(setTimeout(finish, 450)) // brief minimum display
      } else {
        window.addEventListener('load', finish, { once: true })
        timers.push(setTimeout(finish, 3000)) // safety cap if load never fires
      }
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('load', finish)
      timers.forEach(clearTimeout)
    }
  }, [])

  if (gone) return null

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 bg-bg transition-opacity duration-500 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <Image
        src="/HealthTrackerIcon.png"
        alt=""
        width={96}
        height={96}
        priority
        className="h-24 w-24 rounded-2xl"
      />
      <p className="text-2xl font-bold tracking-tight">Health Tracker</p>
      <div className="h-1.5 w-44 overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
