import { TrendingUp, Award, BarChart3 } from 'lucide-react'
import { ChartMockup } from './mockups/chart-mockup'
import { StreakMockup } from './mockups/streak-mockup'

export function InsightsSection() {
  return (
    <section id="insights" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="text-center mb-14 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">Insights & streaks</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          See the pattern. Beat your best.
        </h2>
        <p className="text-fg-muted leading-relaxed">
          The longer you log, the more the app teaches you about your habits.
          Streaks, weekly recaps, personal bests, and smart insights — all derived
          from your own data, computed on the fly.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
        <div className="space-y-5">
          <ChartMockup title="Weight" unit="kg" />

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <BarChart3 className="w-4 h-4 text-accent mb-2" />
              <p className="text-xs uppercase tracking-wider text-fg-muted">Weekly recap</p>
              <p className="text-sm mt-1 leading-snug">5 workouts <span className="text-accent">↑1</span></p>
              <p className="text-sm leading-snug">7.4h sleep <span className="text-accent">↑0.4</span></p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4">
              <Award className="w-4 h-4 text-accent mb-2" />
              <p className="text-xs uppercase tracking-wider text-fg-muted">Personal best</p>
              <p className="text-sm mt-1 leading-snug">85-min workout</p>
              <p className="text-sm leading-snug">9.1h sleep</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4">
              <TrendingUp className="w-4 h-4 text-accent mb-2" />
              <p className="text-xs uppercase tracking-wider text-fg-muted">Smart insight</p>
              <p className="text-sm mt-1 leading-snug text-fg-muted">You sleep 0.7h more on training days.</p>
            </div>
          </div>
        </div>

        <StreakMockup days={12} />
      </div>
    </section>
  )
}
