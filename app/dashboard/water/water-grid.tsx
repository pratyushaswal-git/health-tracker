'use client'

import { useEffect, useRef, useState } from 'react'
import { Droplet, Trophy } from 'lucide-react'
import { setGlasses } from './actions'
import { enqueueWrite, isOnline } from '@/lib/offline/queue'
import { todayIST } from '@/lib/date'
import { tap } from '@/lib/haptics'

export function WaterGrid({
  initialCount,
  target,
}: {
  initialCount: number
  target: number
}) {
  const [count, setCount] = useState(initialCount)
  const [isSaving, setIsSaving] = useState(false)
  const [poppedIdx, setPoppedIdx] = useState<number | null>(null)
  const [justHit, setJustHit] = useState(false)

  // Refs — don't need re-renders, just accurate values inside async callbacks
  const pendingCount = useRef(initialCount)   // what we'll send to the server next
  const committedCount = useRef(initialCount) // last value confirmed saved (for rollback)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevCount = useRef(initialCount)

  const slots = Math.max(target, count)
  const indices = Array.from({ length: slots }, (_, i) => i)

  // Detect the rising edge into the goal.
  useEffect(() => {
    const wasUnder = prevCount.current < target
    const nowMet = count >= target
    if (wasUnder && nowMet) {
      setJustHit(true)
      playChime()
      const t = setTimeout(() => setJustHit(false), 2000)
      const t2 = setTimeout(() => setPoppedIdx(null), 500)
      prevCount.current = count
      return () => {
        clearTimeout(t)
        clearTimeout(t2)
      }
    }
    prevCount.current = count
  }, [count, target])

  function handleTap(index: number) {
    const tapped = index + 1
    const next = count === tapped ? tapped - 1 : tapped

    tap() // tactile feedback on every glass tap
    // Pop animation on tapped glass
    setPoppedIdx(index)
    setTimeout(() => setPoppedIdx((p) => (p === index ? null : p)), 500)

    // Optimistic update — instant, no blocking
    setCount(next)
    pendingCount.current = next

    // Debounce: reset the timer on every tap so rapid taps batch into one save
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      const valueToSave = pendingCount.current
      setIsSaving(true)
      const queueOffline = async () => {
        // Water is an upsert keyed by (user_id, date); the latest queued row
        // for today wins on drain, so we don't accumulate one row per tap.
        await enqueueWrite({
          table: 'water_logs',
          op: 'upsert',
          conflict: 'user_id,date',
          payload: { date: todayIST(), glasses_count: valueToSave },
          description: `Water · ${valueToSave} glasses`,
        })
        committedCount.current = valueToSave
      }
      try {
        if (!isOnline()) {
          await queueOffline()
        } else {
          await setGlasses(valueToSave)
          committedCount.current = valueToSave // mark as committed
        }
      } catch {
        // Network failed mid-flight → queue offline instead of rolling back,
        // so the user's tap survives even on a flaky connection.
        try {
          await queueOffline()
        } catch {
          setCount(committedCount.current)
          pendingCount.current = committedCount.current
        }
      } finally {
        setIsSaving(false)
      }
    }, 600)
  }

  const ml = count * 250
  const targetMl = target * 250
  const pct = Math.min(100, Math.round((count / target) * 100))
  const goalMet = count >= target

  return (
    <div>
      <div className="mb-8 flex items-baseline gap-3">
        <span
          className="font-mono text-5xl font-bold leading-none"
          aria-live="polite"
          aria-atomic="true"
        >
          {count}
        </span>
        <span className="text-fg-muted text-sm">/ {target} glasses</span>
        <span className="ml-auto flex items-center gap-1.5">
          {isSaving && (
            <span className="h-3 w-3 rounded-full border-2 border-fg-muted/20 border-t-fg-muted animate-spin inline-block" />
          )}
          <span className={`font-mono text-sm transition-colors ${isSaving ? 'text-fg-muted/50' : 'text-fg-muted'}`}>
            {ml}ml / {targetMl}ml
          </span>
        </span>
      </div>

      <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {goalMet && (
        <div
          key={justHit ? 'just-hit' : 'persistent'}
          className={`mb-6 bg-accent/10 border border-accent rounded-xl p-4 flex items-center gap-3 ${
            justHit ? 'animate-celebrate animate-goal-glow' : ''
          }`}
        >
          <div className="bg-accent text-bg rounded-full p-2 shrink-0">
            <Trophy size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-accent">Daily water goal hit!</p>
            <p className="text-xs text-fg-muted">
              {count > target
                ? `${count - target} extra glass${count - target === 1 ? '' : 'es'} on top — well over ${targetMl}ml today.`
                : `That's a clean ${targetMl}ml today. Keep it up.`}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3">
        {indices.map((i) => {
          const filled = i < count
          const isPopping = i === poppedIdx
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleTap(i)}
              // No disabled — taps are always accepted; saves are debounced in background
              aria-label={`Glass ${i + 1} of ${target}`}
              aria-pressed={filled}
              className={`aspect-square rounded-xl border transition-all flex items-center justify-center min-h-[64px] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
                filled
                  ? 'bg-accent/10 border-accent text-accent'
                  : 'bg-surface border-border text-fg-muted active:bg-surface/80'
              } ${isPopping ? 'animate-glass-pop' : ''}`}
            >
              <Droplet
                size={28}
                fill={filled ? 'currentColor' : 'none'}
                strokeWidth={filled ? 0 : 1.5}
              />
            </button>
          )
        })}
      </div>

      <p className="mt-6 text-center text-xs text-fg-muted">
        Tap a glass to mark it. Tap a filled glass to undo.
      </p>
    </div>
  )
}

/** A short, gentle bell tone using Web Audio API. */
function playChime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 660
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0)
    osc.start()
    osc.stop(ctx.currentTime + 1.0)
  } catch {
    // ignore — autoplay/permission failures are non-critical
  }
}
