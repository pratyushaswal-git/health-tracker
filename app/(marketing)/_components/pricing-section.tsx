import Link from 'next/link'
import { Check, ArrowRight, Clock } from 'lucide-react'

const INCLUDED = [
  'Unlimited daily logging across 9 trackers',
  'Personal calorie + macro targets (BMR/TDEE)',
  'Streaks, weekly recaps, personal bests',
  'Offline-first PWA with daily push reminder',
  'Full JSON data export, anytime',
  'No ads, ever',
]

export function PricingSection({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section id="pricing" className="bg-surface/30 border-y border-border">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Free — for a limited period.
          </h2>
          <p className="text-fg-muted leading-relaxed max-w-xl mx-auto">
            Every feature is free during the introductory period. No subscription,
            no upsells, no &quot;pro&quot; tier hiding the good features — just sign up and
            start tracking. Existing accounts will get a heads-up well before
            anything changes.
          </p>
        </div>

        <div className="relative rounded-3xl border border-accent/40 bg-surface p-8 sm:p-10 shadow-[0_0_60px_rgba(200,255,0,0.08)]">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-accent text-bg text-xs font-semibold uppercase tracking-wider">
            Introductory
          </div>

          <div className="text-center mb-6">
            <div className="font-mono text-6xl font-bold mb-2 inline-flex items-start gap-1">
              <span className="text-accent text-2xl mt-3">₹</span>
              <span>0</span>
            </div>
            <p className="text-fg-muted text-sm">for a limited period</p>
          </div>

          <div className="flex items-start gap-2.5 mb-7 px-4 py-3 rounded-xl border border-accent/30 bg-accent/5">
            <Clock className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <p className="text-xs text-fg-muted leading-relaxed">
              <span className="text-fg font-medium">Free during the early-access window.</span>{' '}
              The end date isn&apos;t fixed yet — lock in your account now and you&apos;ll
              be notified ahead of any change.
            </p>
          </div>

          <ul className="space-y-3 mb-8">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Link
            href={isAuthed ? '/dashboard' : '/signup'}
            className="group flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-accent text-bg font-semibold hover:opacity-90 active:scale-95 transition"
          >
            {isAuthed ? 'Open dashboard' : 'Create your account'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </Link>
        </div>
      </div>
    </section>
  )
}
