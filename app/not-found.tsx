import Link from 'next/link'
import { Compass } from 'lucide-react'

// Styled 404 for unmatched routes (replaces Next's default bare page).
export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <div className="bg-surface border border-border rounded-full p-3 mb-5">
        <Compass size={28} className="text-accent" />
      </div>
      <p className="font-mono text-sm text-fg-muted">404</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-fg-muted max-w-xs">
        That page doesn’t exist. Let’s get you back on track.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center justify-center bg-accent text-bg rounded-md py-2.5 px-6 font-semibold transition-all duration-100 active:scale-95 hover:opacity-90"
      >
        Back to dashboard
      </Link>
    </main>
  )
}
