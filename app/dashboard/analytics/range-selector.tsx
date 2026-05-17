import Link from 'next/link'

export const RANGES = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
} as const

export type Range = keyof typeof RANGES

export function isRange(v: string | undefined): v is Range {
  return v === '7d' || v === '30d' || v === '90d'
}

export function RangeSelector({ current, loaded = false }: { current: Range; loaded?: boolean }) {
  const items: Range[] = ['7d', '30d', '90d']
  return (
    <div className="inline-flex bg-surface border border-border rounded-full p-1 gap-1">
      {items.map((r) => {
        const active = r === current
        // Once analytics has been loaded once, preserve the load=1 flag so
        // switching range refetches automatically without a second click.
        const params = new URLSearchParams()
        params.set('range', r)
        if (loaded) params.set('load', '1')
        const href = `/dashboard/analytics?${params.toString()}`
        return (
          <Link
            key={r}
            href={href}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              active
                ? 'bg-accent text-bg'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            {r}
          </Link>
        )
      })}
    </div>
  )
}
