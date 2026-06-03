import Image from 'next/image'
import Link from 'next/link'
import { getUser } from '@/lib/supabase/server'

export async function MarketingHeader() {
  const user = await getUser()

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-bg/70 border-b border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 active:scale-95 transition">
          <Image
            src="/HealthTrackerIcon.png"
            alt=""
            width={32}
            height={32}
            className="rounded-md"
            priority
          />
          <span className="font-semibold tracking-tight text-fg">Health Tracker</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-fg-muted">
          <a href="/#features" className="hover:text-fg transition">Features</a>
          <a href="/#insights" className="hover:text-fg transition">Insights</a>
          <a href="/#privacy" className="hover:text-fg transition">Privacy</a>
          <a href="/#built-by" className="hover:text-fg transition">Built by</a>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg bg-accent text-bg text-sm font-medium hover:opacity-90 active:scale-95 transition"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-block px-3 py-2 text-sm text-fg-muted hover:text-fg transition"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg bg-accent text-bg text-sm font-medium hover:opacity-90 active:scale-95 transition"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
