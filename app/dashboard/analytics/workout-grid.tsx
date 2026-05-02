/**
 * Calendar-style consistency strip. 7 columns (one week).
 * Each cell = one day; filled if there's a non-rest workout, dim if rested or empty.
 */

type Cell = {
  date: string
  type: string | null
  duration: number | null
}

const TYPE_COLORS: Record<string, string> = {
  strength: 'bg-accent',
  hiit: 'bg-accent',
  cardio: 'bg-accent/80',
  'walk-run': 'bg-accent/70',
  yoga: 'bg-accent/60',
  mobility: 'bg-accent/50',
  striking: 'bg-accent/90',
  rest: 'bg-fg-muted/20',
}

export function WorkoutGrid({ cells }: { cells: Cell[] }) {
  if (cells.length === 0) {
    return (
      <div className="text-sm text-fg-muted py-4 text-center">
        No workout data in this range.
      </div>
    )
  }

  // Pad to align with weeks (start on Monday for the topmost row)
  // Take the first cell's weekday and prepend empty cells.
  const firstDate = new Date(cells[0].date)
  // 0 = Sunday, 1 = Monday … shift so Monday is leftmost
  const dow = (firstDate.getDay() + 6) % 7 // 0=Mon … 6=Sun
  const padded: (Cell | null)[] = [
    ...Array(dow).fill(null),
    ...cells,
  ]

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1.5">
        {padded.map((c, i) => {
          if (!c) return <div key={`pad-${i}`} className="aspect-square" />
          const color = c.type ? TYPE_COLORS[c.type] ?? 'bg-fg-muted/30' : 'bg-fg-muted/10'
          const tooltip = c.type
            ? `${c.date} · ${c.type}${c.duration != null ? ` · ${c.duration}m` : ''}`
            : `${c.date} · no workout`
          return (
            <div
              key={c.date}
              title={tooltip}
              className={`aspect-square rounded-sm ${color}`}
            />
          )
        })}
      </div>
      <div className="flex items-center gap-3 text-xs text-fg-muted">
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-accent" /> active
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-fg-muted/20" /> rest
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-fg-muted/10" /> none logged
        </span>
      </div>
    </div>
  )
}
