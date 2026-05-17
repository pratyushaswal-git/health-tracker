import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function TrackerHeader({
  title,
  subtitle,
  backHref = '/dashboard',
  backLabel = 'Dashboard',
}: {
  title: string
  subtitle?: React.ReactNode
  backHref?: string
  backLabel?: string
}) {
  return (
    <header>
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 bg-surface border border-border hover:border-accent active:bg-bg active:scale-95 active:opacity-80 rounded-full pl-3 pr-5 py-2.5 text-sm font-medium text-fg transition-all duration-100"
      >
        <ArrowLeft size={18} />
        <span>{backLabel}</span>
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle && <div className="mt-2 text-xs text-fg-muted">{subtitle}</div>}
    </header>
  )
}
