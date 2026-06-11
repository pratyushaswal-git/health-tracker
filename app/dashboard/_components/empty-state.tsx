import type { LucideIcon } from 'lucide-react'

/**
 * Shared empty-state block — an optional icon, a primary label, and an
 * optional hint line. Used by tracker today-lists and analytics charts so
 * "nothing here yet" reads consistently across the app.
 *
 * `compact` trims the vertical padding for inline list placements; the
 * default taller size suits chart/card placeholders.
 */
export function EmptyState({
  icon: Icon,
  label,
  hint,
  compact = false,
}: {
  icon?: LucideIcon
  label: string
  hint?: string
  compact?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-6' : 'h-44'
      }`}
    >
      {Icon && <Icon size={22} className="text-fg-muted/60 mb-2" />}
      <p className="text-sm text-fg-muted">{label}</p>
      {hint && <p className="mt-1 text-xs text-fg-muted/70">{hint}</p>}
    </div>
  )
}
