'use client'

// Route-level error boundary. Catches errors thrown during rendering of any
// route segment that doesn't have its own closer boundary. Replaces the old
// blank-screen crash with a styled, recoverable fallback.

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Surface to the console in dev; stripped from prod by removeConsole.
    console.error(error)
  }, [error])

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <div className="bg-red-500/10 border border-red-500/30 rounded-full p-3 mb-5">
        <AlertTriangle size={28} className="text-red-400" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-sm text-fg-muted max-w-xs">
        An unexpected error occurred. You can try again — your data is safe.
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
