import { Flame, Trophy } from 'lucide-react'

export function StreakMockup({ days = 12 }: { days?: number }) {
  const dots = Array.from({ length: 14 }).map((_, i) => i < days)
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 w-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider text-fg-muted">Streak</span>
        <span className="inline-flex items-center gap-1 text-xs font-mono text-accent">
          <Trophy className="w-3 h-3" /> Best 18
        </span>
      </div>
      <div className="flex items-baseline gap-2 mb-4">
        <Flame className="w-6 h-6 text-accent" />
        <span className="font-mono text-3xl font-bold">{days}</span>
        <span className="text-sm text-fg-muted">day all-in streak</span>
      </div>
      <div className="grid grid-cols-14 gap-1" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
        {dots.map((on, i) => (
          <div
            key={i}
            className={`aspect-square rounded-sm ${
              on ? 'bg-accent shadow-[0_0_6px_rgba(200,255,0,0.4)]' : 'bg-border'
            }`}
          />
        ))}
      </div>
      <p className="text-[11px] text-fg-muted mt-3">All check-ins logged for 12 days running.</p>
    </div>
  )
}
