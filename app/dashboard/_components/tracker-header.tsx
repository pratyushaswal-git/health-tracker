import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function TrackerHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle?: React.ReactNode
}) {
  return (
    <header>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 bg-surface border border-border hover:border-accent active:bg-bg rounded-full pl-3 pr-5 py-2.5 text-sm font-medium text-fg transition-colors"
      >
        <ArrowLeft size={18} />
        <span>Dashboard</span>
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle && <div className="mt-2 text-xs text-fg-muted">{subtitle}</div>}
    </header>
  )
}
