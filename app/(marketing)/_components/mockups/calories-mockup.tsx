import { Flame } from 'lucide-react'

function MacroBar({ label, current, target }: { label: string; current: number; target: number }) {
  const pct = Math.min(100, (current / target) * 100)
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-1">
        <span className="text-fg-muted">{label}</span>
        <span className="font-mono text-fg-muted">{current}<span className="opacity-50">/{target}g</span></span>
      </div>
      <div className="h-1.5 rounded-full bg-bg/60 overflow-hidden">
        <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function CaloriesMockup({
  current = 1840,
  target = 2200,
}: {
  current?: number
  target?: number
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-accent" />
          <span className="text-xs uppercase tracking-wider text-fg-muted">Calories</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/10 text-accent">On track</span>
      </div>
      <div className="flex items-baseline gap-2 mb-4">
        <span className="font-mono text-3xl font-bold tabular-nums">{current.toLocaleString()}</span>
        <span className="text-sm text-fg-muted font-mono">/ {target.toLocaleString()} kcal</span>
      </div>
      <div className="space-y-2.5">
        <MacroBar label="Protein" current={142} target={180} />
        <MacroBar label="Carbs" current={195} target={240} />
        <MacroBar label="Fat" current={58} target={70} />
      </div>
    </div>
  )
}
