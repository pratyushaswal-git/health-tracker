'use client'

import { useState, useTransition } from 'react'
import { Droplet } from 'lucide-react'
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

  // Show at least `target` slots; if user logs more than target, expand.
  const slots = Math.max(target, count)
  const indices = Array.from({ length: slots }, (_, i) => i)

  function handleTap(index: number) {
    // Tap glass #N (1-indexed) to set count = N. Tap a filled glass to drop to N-1.
    const tapped = index + 1
    const next = count === tapped ? tapped - 1 : tapped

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

  return (
    <div>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="font-mono text-5xl font-bold leading-none">{count}</span>
        <span className="text-fg-muted text-sm">/ {target} glasses</span>
        <span className="ml-auto font-mono text-sm text-fg-muted">
          {ml}ml / {targetMl}ml
        </span>
      </div>

      <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-4 gap-3">
        {indices.map((i) => {
          const filled = i < count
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
              } disabled:opacity-60`}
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
