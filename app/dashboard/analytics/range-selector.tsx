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

export function RangeSelector({ current }: { current: Range }) {
  const items: Range[] = ['7d', '30d', '90d']
  return (
    <div className="inline-flex bg-surface border border-border rounded-full p-1 gap-1">
      {items.map((r) => {
        const active = r === current
        const href = r === '30d' ? '/dashboard/analytics' : `/dashboard/analytics?range=${r}`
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
