import { Lightbulb, Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { streakFromDates } from '@/lib/streaks'

// ============================================================================
// Pure computation — all derived from data analytics already fetches over the
// selected range. No additional DB queries.
// ============================================================================

type WorkoutRow = { date: string; type: string; duration_mins: number | null }
type SleepRow = { date: string; hours: number }
type CalRow = { date: string; kcal: number }

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

function weekdayOf(iso: string): number {
  return new Date(`${iso}T12:00:00Z`).getUTCDay()
}

// ---- Weekly recap (this 7d vs prior 7d) ------------------------------------

export type Recap = {
  workouts: { now: number; prev: number }
  avgSleep: { now: number; prev: number }
  onTargetDays: { now: number; prev: number }
} | null

export function computeRecap(
  dateRange: string[],
  workouts: WorkoutRow[],
  sleeps: SleepRow[],
  calories: CalRow[],
  calorieTarget: number,
): Recap {
  if (dateRange.length < 14) return null // need two full weeks to compare

  const thisWeek = new Set(dateRange.slice(-7))
  const lastWeek = new Set(dateRange.slice(-14, -7))

  const countWorkouts = (week: Set<string>) =>
    workouts.filter((w) => w.type !== 'rest' && week.has(w.date)).length

  const avgSleepFor = (week: Set<string>) => {
    const s = sleeps.filter((r) => week.has(r.date))
    return s.length ? s.reduce((a, r) => a + Number(r.hours), 0) / s.length : 0
  }

  const onTargetFor = (week: Set<string>) =>
    calories.filter((c) => week.has(c.date) && c.kcal > 0 && c.kcal <= calorieTarget).length

  return {
    workouts: { now: countWorkouts(thisWeek), prev: countWorkouts(lastWeek) },
    avgSleep: { now: avgSleepFor(thisWeek), prev: avgSleepFor(lastWeek) },
    onTargetDays: { now: onTargetFor(thisWeek), prev: onTargetFor(lastWeek) },
  }
}

// ---- Smart insights (rule-based) -------------------------------------------

export function computeInsights(workouts: WorkoutRow[], sleeps: SleepRow[]): string[] {
  const out: string[] = []

  const workoutDates = new Set(workouts.filter((w) => w.type !== 'rest').map((w) => w.date))

  // Rule 1: sleep on workout days vs rest days
  const onWorkout = sleeps.filter((s) => workoutDates.has(s.date)).map((s) => Number(s.hours))
  const offWorkout = sleeps.filter((s) => !workoutDates.has(s.date)).map((s) => Number(s.hours))
  if (onWorkout.length >= 2 && offWorkout.length >= 2) {
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
    const diff = avg(onWorkout) - avg(offWorkout)
    if (Math.abs(diff) >= 0.5) {
      const mins = Math.round(Math.abs(diff) * 60)
      out.push(
        diff > 0
          ? `You sleep about ${mins} min more on days you train.`
          : `You sleep about ${mins} min less on days you train.`,
      )
    }
  }

  // Rule 2: most common training weekday
  if (workoutDates.size >= 4) {
    const byDay = new Array(7).fill(0)
    for (const d of workoutDates) byDay[weekdayOf(d)]++
    const max = Math.max(...byDay)
    const leaders = byDay.map((c, i) => ({ c, i })).filter((x) => x.c === max)
    if (max >= 2 && leaders.length === 1) {
      out.push(`${WEEKDAYS[leaders[0].i]} is your most consistent training day.`)
    }
  }

  return out.slice(0, 2)
}

// ---- Personal bests --------------------------------------------------------

export type PersonalBests = {
  longestWorkout: number | null
  longestWorkoutStreak: number
  bestSleep: number | null
}

export function computePersonalBests(
  workouts: WorkoutRow[],
  sleeps: SleepRow[],
  today: string,
): PersonalBests {
  const durations = workouts.map((w) => Number(w.duration_mins) || 0).filter((d) => d > 0)
  const longestWorkout = durations.length ? Math.max(...durations) : null

  const workoutDates = new Set(workouts.filter((w) => w.type !== 'rest').map((w) => w.date))
  const { best: longestWorkoutStreak } = streakFromDates(workoutDates, today)

  const hours = sleeps.map((s) => Number(s.hours)).filter((h) => h > 0)
  const bestSleep = hours.length ? Math.max(...hours) : null

  return { longestWorkout, longestWorkoutStreak, bestSleep }
}

// ============================================================================
// Presentational components
// ============================================================================

export function WeeklyRecap({ recap }: { recap: Recap }) {
  if (!recap) return null
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">This week vs last</h2>
      <div className="space-y-2.5">
        <RecapRow label="Workouts" now={recap.workouts.now} prev={recap.workouts.prev} higherIsBetter />
        <RecapRow
          label="Avg sleep"
          now={recap.avgSleep.now}
          prev={recap.avgSleep.prev}
          higherIsBetter
          format={(v) => `${v.toFixed(1)}h`}
        />
        <RecapRow
          label="On-target days"
          now={recap.onTargetDays.now}
          prev={recap.onTargetDays.prev}
          higherIsBetter
        />
      </div>
    </section>
  )
}

function RecapRow({
  label,
  now,
  prev,
  higherIsBetter,
  format = (v) => String(v),
}: {
  label: string
  now: number
  prev: number
  higherIsBetter: boolean
  format?: (v: number) => string
}) {
  const delta = now - prev
  const flat = Math.abs(delta) < 0.05
  const good = higherIsBetter ? delta > 0 : delta < 0
  const Icon = flat ? Minus : delta > 0 ? TrendingUp : TrendingDown
  const tone = flat ? 'text-fg-muted' : good ? 'text-accent' : 'text-red-400'
  const deltaStr = flat ? 'same' : `${delta > 0 ? '+' : '-'}${format(Math.abs(delta))}`

  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-fg-muted">{label}</span>
      <div className="flex items-center gap-3">
        <span className="font-mono text-sm text-fg">{format(now)}</span>
        <span className={`inline-flex items-center gap-1 text-xs font-mono ${tone}`}>
          <Icon size={13} />
          {deltaStr}
        </span>
      </div>
    </div>
  )
}

export function SmartInsights({ insights }: { insights: string[] }) {
  if (insights.length === 0) return null
  return (
    <section className="bg-accent/5 border border-accent/30 rounded-xl p-4 space-y-2">
      {insights.map((line, i) => (
        <div key={i} className="flex items-start gap-2.5">
          <Lightbulb size={16} className="text-accent shrink-0 mt-0.5" />
          <p className="text-sm text-fg leading-snug">{line}</p>
        </div>
      ))}
    </section>
  )
}

export function PersonalBestsCard({ bests }: { bests: PersonalBests }) {
  const items = [
    { label: 'Longest workout', value: bests.longestWorkout != null ? `${bests.longestWorkout} min` : '—' },
    { label: 'Best workout streak', value: bests.longestWorkoutStreak > 0 ? `${bests.longestWorkoutStreak} d` : '—' },
    { label: 'Best sleep', value: bests.bestSleep != null ? `${bests.bestSleep.toFixed(1)} h` : '—' },
  ]
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Trophy size={15} className="text-accent" />
        <h2 className="text-xs uppercase tracking-widest text-fg-muted">Personal bests</h2>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {items.map((it) => (
          <div key={it.label}>
            <p className="font-mono text-xl font-bold leading-none">{it.value}</p>
            <p className="mt-1.5 text-[11px] text-fg-muted leading-tight">{it.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
