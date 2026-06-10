'use client'

import { useState } from 'react'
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

  async function handleShare() {
    if (busy) return
    tap()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/share-card')
      if (!res.ok) throw new Error('Could not generate image')
      const blob = await res.blob()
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
