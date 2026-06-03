import { TrendingDown } from 'lucide-react'

const POINTS = [82.4, 82.1, 81.9, 81.7, 81.6, 81.2, 81.0, 80.7, 80.5, 80.4, 80.1, 79.9, 79.6, 79.5]

export function ChartMockup({ title = 'Weight', unit = 'kg' }: { title?: string; unit?: string }) {
  const min = Math.min(...POINTS) - 0.5
  const max = Math.max(...POINTS) + 0.5
  const w = 280
  const h = 100
  const step = w / (POINTS.length - 1)
  const path = POINTS
    .map((v, i) => {
      const x = i * step
      const y = h - ((v - min) / (max - min)) * h
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')

  const fillPath = `${path} L ${w} ${h} L 0 ${h} Z`
  const latest = POINTS[POINTS.length - 1]
  const start = POINTS[0]
  const delta = (latest - start).toFixed(1)

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 w-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider text-fg-muted">{title} · 14d</span>
        <span className="inline-flex items-center gap-1 text-xs font-mono text-accent">
          <TrendingDown className="w-3 h-3" /> {delta}{unit}
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24 overflow-visible">
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8ff00" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#c8ff00" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((p) => (
          <line key={p} x1="0" x2={w} y1={h * p} y2={h * p} stroke="#262626" strokeDasharray="2 4" />
        ))}
        <path d={fillPath} fill="url(#chart-fill)" />
        <path d={path} fill="none" stroke="#c8ff00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {POINTS.map((v, i) => {
          const x = i * step
          const y = h - ((v - min) / (max - min)) * h
          const last = i === POINTS.length - 1
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={last ? 4 : 2}
              fill={last ? '#c8ff00' : '#0a0a0a'}
              stroke="#c8ff00"
              strokeWidth={last ? 0 : 1.5}
            />
          )
        })}
      </svg>
      <div className="flex justify-between text-[10px] font-mono text-fg-muted mt-2">
        <span>{start}{unit}</span>
        <span>today {latest}{unit}</span>
      </div>
    </div>
  )
}
