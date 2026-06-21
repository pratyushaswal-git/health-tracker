'use client'

import { useEffect, useRef, useState } from 'react'
import { Share2, Loader2 } from 'lucide-react'
import { tap, success } from '@/lib/haptics'

/**
 * Generates a branded share image of today's progress (server-rendered at
 * /api/share-card) and hands it to the native share sheet via the Web Share
 * API. Falls back to a plain download where file-sharing isn't supported
 * (most desktop browsers).
 */
export function ShareButton() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const warmedRef = useRef(false)

  // Warm the image route on mount so the next/og WASM + fonts initialise on the
  // lambda seconds before the user taps Share. This absorbs the serverless cold
  // start in the background, so the real render hits a warm instance and
  // succeeds on the first tap. Fire-and-forget; failures are irrelevant here.
  useEffect(() => {
    if (warmedRef.current) return // guard React StrictMode double-mount
    warmedRef.current = true
    fetch('/api/share-card?warm=1', { cache: 'no-store' }).catch(() => {})
  }, [])

  // Safety net for the case where the warm request hit a different instance than
  // this tap (or warming hadn't finished): the first (cold) invocation can throw
  // while the next/og WASM initialises, then succeed once warm. Retry with
  // increasing backoff so a later attempt lands on the now-warm instance.
  async function fetchCardBlob(): Promise<Blob> {
    const backoffs = [700, 1600] // ms between attempts (3 attempts total)
    let lastErr: unknown
    for (let attempt = 0; attempt <= backoffs.length; attempt++) {
      try {
        const res = await fetch('/api/share-card', { cache: 'no-store' })
        if (!res.ok) throw new Error(`status ${res.status}`)
        return await res.blob()
      } catch (e) {
        lastErr = e
        if (attempt < backoffs.length) {
          await new Promise((r) => setTimeout(r, backoffs[attempt]))
        }
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('Could not generate image')
  }

  async function handleShare() {
    if (busy) return
    tap()
    setBusy(true)
    setError(null)
    try {
      const blob = await fetchCardBlob()
      const file = new File([blob], 'health-tracker-today.png', { type: 'image/png' })

      const shareData = {
        files: [file],
        title: 'My Health Tracker',
        // URL inside `text` (not the `url` field) — WhatsApp and most targets
        // drop `url` when files are attached, but keep it clickable in text.
        text: "Here's my health check-in for today 💪 Track yours: https://health-tracker-six-gilt.vercel.app",
      }

      // Web Share API Level 2 (file sharing) — mobile browsers / installed PWA.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData)
        success()
      } else {
        // Desktop / unsupported — download the PNG instead.
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'health-tracker-today.png'
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      }
    } catch (err) {
      // AbortError = user dismissed the share sheet; not a real error.
      if (err instanceof Error && err.name === 'AbortError') {
        setBusy(false)
        return
      }
      setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleShare}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface py-3 text-sm font-semibold transition-all hover:border-accent/50 active:scale-95 disabled:opacity-60"
      >
        {busy ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Preparing…
          </>
        ) : (
          <>
            <Share2 size={16} className="text-accent" />
            Share today
          </>
        )}
      </button>
      {error && (
        <p className="mt-2 text-center text-xs text-red-400">{error}</p>
      )}
    </div>
  )
}
