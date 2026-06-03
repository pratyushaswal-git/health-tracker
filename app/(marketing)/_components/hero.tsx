import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { WaterMockup } from './mockups/water-mockup'
import { CaloriesMockup } from './mockups/calories-mockup'

export function Hero({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient accent glow */}
      <div
        className="absolute inset-x-0 -top-40 h-[500px] pointer-events-none"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, rgba(200,255,0,0.12) 0%, transparent 70%)',
        }}
        aria-hidden
      />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-center">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Free · Offline-first · No ads
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] mb-5">
            Your health,
            <br />
            <span className="text-accent">one tap at a time.</span>
          </h1>

          <p className="text-lg text-fg-muted leading-relaxed mb-8 max-w-xl">
            A mobile-first PWA that tracks nine daily health signals,
            calculates your personal targets, and keeps working
            even when you&apos;re offline.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              href={isAuthed ? '/dashboard' : '/signup'}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-bg font-semibold hover:opacity-90 active:scale-95 transition shadow-[0_0_30px_rgba(200,255,0,0.25)]"
            >
              {isAuthed ? 'Open dashboard' : 'Get started — free'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
            </Link>
            {!isAuthed && (
              <Link
                href="/login"
                className="px-6 py-3 rounded-xl border border-border hover:border-accent/60 text-fg font-medium transition active:scale-95"
              >
                Sign in
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-fg-muted">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Installable on iOS & Android
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Your data stays yours
            </span>
          </div>
        </div>

        {/* Hero visual — two stacked mockup cards */}
        <div className="relative">
          <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-accent/15 to-transparent blur-3xl pointer-events-none" />
          <div className="relative space-y-3 max-w-md mx-auto lg:ml-auto">
            <CaloriesMockup />
            <WaterMockup />
          </div>
        </div>
      </div>
    </section>
  )
}
