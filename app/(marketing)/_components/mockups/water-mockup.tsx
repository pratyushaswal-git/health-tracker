import { Droplet } from 'lucide-react'

export function WaterMockup({ glasses = 11, target = 16 }: { glasses?: number; target?: number }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplet className="w-4 h-4 text-accent" />
          <span className="text-xs uppercase tracking-wider text-fg-muted">Water</span>
        </div>
        <span className="text-xs font-mono text-fg-muted">{glasses}/{target}</span>
      </div>
      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: target }).map((_, i) => (
          <div
            key={i}
            className={`aspect-square rounded-md border ${
              i < glasses
                ? 'bg-accent border-accent shadow-[0_0_8px_rgba(200,255,0,0.35)]'
                : 'border-border bg-bg/40'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
