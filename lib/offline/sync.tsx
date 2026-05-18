'use client'

/**
 * Mounts once in the dashboard layout. Three jobs:
 *
 * 1. On mount: if online, drain any mutations queued from a previous session.
 * 2. While online: re-drain whenever `online` fires (e.g. wifi flips back on).
 * 3. Renders a small floating badge whenever the queue is non-empty or the
 *    network is currently offline. Click → triggers an immediate drain.
 *
 * Refreshes its own state via the `offline-queue-changed` custom event,
 * which is fired by enqueueWrite() and by drain() on success.
 */

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CloudOff, RefreshCw, Check } from 'lucide-react'
import { drain, pending } from './queue'

export function SyncManager() {
  const router = useRouter()
  const [count, setCount] = useState(0)
  const [online, setOnline] = useState(true)
  const [justFlushed, setJustFlushed] = useState(false)
  const [isPending, startTransition] = useTransition()

  const refresh = () => {
    pending().then(setCount).catch(() => {})
  }

  const tryDrain = () => {
    startTransition(async () => {
      const before = await pending()
      const { flushed } = await drain()
      const after = await pending()
      setCount(after)
      if (flushed > 0) {
        // Drain went straight through the Supabase client, bypassing the
        // server actions that normally call revalidatePath(). Refresh
        // current route so server components rehydrate with the new data.
        router.refresh()
        if (before > 0 && after === 0) {
          setJustFlushed(true)
          setTimeout(() => setJustFlushed(false), 2200)
        }
      }
    })
  }

  useEffect(() => {
    setOnline(navigator.onLine)
    refresh()

    // Drain on first mount in case the previous session left work behind.
    if (navigator.onLine) tryDrain()

    const onOnline = () => {
      setOnline(true)
      tryDrain()
    }
    const onOffline = () => setOnline(false)
    const onQueueChanged = () => refresh()

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('offline-queue-changed', onQueueChanged)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('offline-queue-changed', onQueueChanged)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Nothing to show: online + queue empty + not in the brief "just flushed" window.
  if (online && count === 0 && !justFlushed) return null

  // "Just flushed" toast (sits above the bottom nav for ~2s).
  if (justFlushed) {
    return (
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <div className="bg-accent text-bg text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
          <Check size={14} />
          Synced
        </div>
      </div>
    )
  }

  const label = !online
    ? count > 0
      ? `Offline · ${count} pending`
      : 'Offline'
    : `${count} pending`

  return (
    <button
      type="button"
      onClick={tryDrain}
      disabled={isPending || !online}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-surface border border-border text-fg text-xs font-medium px-4 py-2 rounded-full flex items-center gap-2 shadow-lg active:scale-95 transition-transform disabled:opacity-70"
    >
      {!online ? <CloudOff size={14} /> : <RefreshCw size={14} className={isPending ? 'animate-spin' : ''} />}
      {label}
    </button>
  )
}
