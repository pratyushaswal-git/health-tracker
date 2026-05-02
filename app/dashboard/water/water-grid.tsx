'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Droplet, Trophy } from 'lucide-react'
import { setGlasses } from './actions'

export function WaterGrid({
  initialCount,
  target,
}: {
  initialCount: number
  target: number
}) {
  const [count, setCount] = useState(initialCount)
  const [isPending, startTransition] = useTransition()
  // The index that was just tapped — used to drive the per-glass pop animation.
  const [poppedIdx, setPoppedIdx] = useState<number | null>(null)
  // Whether to play the celebration animation (just-hit). Banner itself is
  // controlled by `count >= target`.
  const [justHit, setJustHit] = useState(false)
  const prevCount = useRef(initialCount)

  // Show at least `target` slots; if user logs more than target, expand.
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
      // Clear pop after animation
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
    // Tap glass #N (1-indexed) to set count = N. Tap a filled glass to drop to N-1.
    const tapped = index + 1
    const next = count === tapped ? tapped - 1 : tapped

    // Pop the tapped glass briefly
    setPoppedIdx(index)
    setTimeout(() => setPoppedIdx((p) => (p === index ? null : p)), 500)

    setCount(next) // optimistic
    startTransition(async () => {
      try {
        await setGlasses(next)
      } catch {
        setCount(count) // rollback
      }
    })
  }

  const ml = count * 250
  const targetMl = target * 250
  const pct = Math.min(100, Math.round((count / target) * 100))
  const goalMet = count >= target

  return (
    <div>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="font-mono text-5xl font-bold leading-none">{count}</span>
        <span className="text-fg-muted text-sm">/ {target} glasses</span>
        <span className="ml-auto font-mono text-sm text-fg-muted">
          {ml}ml / {targetMl}ml
        </span>
      </div>

      <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Celebration banner — shows whenever goal is met; animated on the
          rising edge into met. */}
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
              disabled={isPending}
              aria-label={`Glass ${i + 1}${filled ? ', filled' : ', empty'}`}
              className={`aspect-square rounded-xl border transition-all flex items-center justify-center min-h-[64px] ${
                filled
                  ? 'bg-accent/10 border-accent text-accent'
                  : 'bg-surface border-border text-fg-muted active:bg-surface/80'
              } disabled:opacity-60 ${isPopping ? 'animate-glass-pop' : ''}`}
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
