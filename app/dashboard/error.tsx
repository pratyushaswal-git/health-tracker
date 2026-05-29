'use client'

// Dashboard-scoped error boundary. Because it lives under app/dashboard, it
// renders *inside* the dashboard layout — so BottomNav + SyncManager stay
// usable and the user isn't stranded if a single tracker page throws.

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="px-6 pt-16 pb-24 flex flex-col items-center text-center">
      <div className="bg-red-500/10 border border-red-500/30 rounded-full p-3 mb-5">
        <AlertTriangle size={28} className="text-red-400" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Couldn’t load this page</h1>
      <p className="mt-2 text-sm text-fg-muted max-w-xs">
        Something failed while fetching your data. Try again, or head back to your dashboard.
      </p>
      <div className="mt-6 flex flex-col gap-3 w-full max-w-xs">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center gap-2 bg-accent text-bg rounded-md py-2.5 font-semibold transition-all duration-100 active:scale-95 hover:opacity-90"
        >
          <RotateCcw size={18} />
          Try again
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center bg-surface border border-border hover:border-accent rounded-md py-2.5 font-medium transition-colors"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  )
}
