import Link from 'next/link'
import { Scale, Ruler, ChevronRight } from 'lucide-react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { RangeSelector, RANGES, isRange, type Range } from './range-selector'
import { WorkoutGrid } from './workout-grid'
import { WeightTrendChart, CaloriesChart, SleepChart } from './charts-dynamic'

type SearchParams = Promise<{ range?: string; load?: string }>

/** Build an array of N consecutive ISO date strings ending today (IST). */
function buildDateRange(days: number): string[] {
  const today = todayIST()
  // Anchor to IST today at noon to avoid DST drift, then walk back
  const anchor = new Date(`${today}T12:00:00+05:30`)
  const dates: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { range: rawRange, load } = await searchParams
  const range: Range = isRange(rawRange) ? rawRange : '30d'
  const days = RANGES[range]
  const loaded = load === '1'

  // Always fetch the two latest-row entries for the quick-log tiles — these
  // are cheap single-row lookups and the tiles need to show even before the
  // user clicks "Load analytics".
  const [{ data: latestWeight }, { data: latestMeasurement }] = await Promise.all([
    supabase
      .from('weight_logs')
      .select('date, weight_kg')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('measurements')
      .select('date, waist_cm, chest_cm, arms_cm')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const latestWeightVal =
    latestWeight?.weight_kg != null ? Number(latestWeight.weight_kg) : null

  // Reusable quick-log tiles section — shown in both the unloaded shell and
  // the loaded view, so users can always log weight/measurements without
  // pulling all the chart data first.
  function QuickLogTiles({ deltaLabel }: { deltaLabel?: string }) {
    return (
      <section className="grid grid-cols-2 gap-3">
        <LogTile
          href="/dashboard/weight"
          icon={Scale}
          label="Log weight"
          value={latestWeightVal != null ? `${latestWeightVal.toFixed(1)} kg` : '—'}
          sub={
            deltaLabel
              ? deltaLabel
              : latestWeight?.date
                ? `last ${latestWeight.date}`
                : 'no entries yet'
          }
        />
        <LogTile
          href="/dashboard/measurements"
          icon={Ruler}
          label="Log measurements"
          value={
            latestMeasurement?.waist_cm != null
              ? `${Number(latestMeasurement.waist_cm).toFixed(1)} cm`
              : '—'
          }
          sub={
            latestMeasurement?.waist_cm != null
              ? `waist · last ${latestMeasurement.date}`
              : 'no entries yet'
          }
        />
      </section>
    )
  }

  // Gate: don't run the heavy chart queries until the user explicitly
  // requests analytics. The quick-log tiles above still appear so today's
  // weight/measurement can be logged with one tap.
  if (!loaded) {
    return (
      <main className="min-h-screen bg-bg text-fg">
        <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
          <TrackerHeader title="Analytics" subtitle={<>Last {range}</>} />
          <RangeSelector current={range} loaded={false} />
          <QuickLogTiles />
          <section
            className="bg-surface border border-border rounded-xl text-center"
            style={{ padding: '2rem 1.5rem' }}
          >
            <p className="text-sm text-fg-muted max-w-xs mx-auto">
              Analytics aren&apos;t loaded yet. Pick a range above, then load.
            </p>
            <Link
              href={`/dashboard/analytics?range=${range}&load=1`}
              prefetch={false}
              className="inline-block bg-accent text-bg px-6 py-3 rounded-full font-semibold text-sm active:scale-95 transition-transform"
              style={{ marginTop: '1.25rem' }}
            >
              Load analytics
            </Link>
          </section>
        </div>
      </main>
    )
  }

  const dateRange = buildDateRange(days)
  const startDate = dateRange[0]

  const [
    { data: profile },
    { data: weights },
    { data: meals },
    { data: workouts },
    { data: sleeps },
    { data: waterLogs },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('daily_calorie_target, daily_water_glasses_target, weight_kg_starting, goal_weight_kg')
      .eq('id', user.id)
      .single(),
    supabase
      .from('weight_logs')
      .select('date, weight_kg')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .order('date', { ascending: true }),
    supabase
      .from('meals')
      .select('date, calories')
      .eq('user_id', user.id)
      .gte('date', startDate),
    supabase
      .from('workouts')
      .select('date, type, duration_mins')
      .eq('user_id', user.id)
      .gte('date', startDate),
    supabase
      .from('sleep_logs')
      .select('date, hours')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .order('date', { ascending: true }),
    supabase
      .from('water_logs')
      .select('date, glasses_count')
      .eq('user_id', user.id)
      .gte('date', startDate),
  ])

  // ---- aggregate calories per day -------------------------------------------
  const kcalByDate = new Map<string, number>()
  ;(meals ?? []).forEach((m) => {
    kcalByDate.set(m.date, (kcalByDate.get(m.date) ?? 0) + Number(m.calories))
  })
  const caloriesSeries = dateRange.map((d) => ({
    date: d,
    kcal: kcalByDate.get(d) ?? 0,
  }))

  // ---- workout consistency cells --------------------------------------------
  const workoutByDate = new Map<string, { type: string; duration_mins: number | null }>()
  ;(workouts ?? []).forEach((w) => {
    // If a date has multiple workouts, prefer non-rest
    const existing = workoutByDate.get(w.date)
    if (!existing || (existing.type === 'rest' && w.type !== 'rest')) {
      workoutByDate.set(w.date, { type: w.type, duration_mins: w.duration_mins })
    }
  })
  const workoutCells = dateRange.map((d) => {
    const entry = workoutByDate.get(d) ?? null
    return { date: d, type: entry?.type ?? null, duration: entry?.duration_mins ?? null }
  })

  // ---- top stats ------------------------------------------------------------
  const calorieTarget = profile?.daily_calorie_target ?? 2290
  const goalWeight = profile?.goal_weight_kg != null ? Number(profile.goal_weight_kg) : null

  // Avg kcal — only count days that had at least one meal logged
  const daysWithMeals = caloriesSeries.filter((c) => c.kcal > 0)
  const avgKcal = daysWithMeals.length
    ? Math.round(daysWithMeals.reduce((s, c) => s + c.kcal, 0) / daysWithMeals.length)
    : 0

  // Active days = distinct dates with a non-rest workout
  const activeDays = new Set(
    (workouts ?? []).filter((w) => w.type !== 'rest').map((w) => w.date),
  ).size

  // Avg sleep — only counts logged days
  const avgSleep = (sleeps ?? []).length
    ? (sleeps!.reduce((s, r) => s + Number(r.hours), 0) / sleeps!.length)
    : 0

  // ---- per-chart on-target scores (% days hitting goal) ---------------------
  // Calories: of days you logged something, % at or under target
  const caloriesScore =
    daysWithMeals.length > 0
      ? Math.round(
          (daysWithMeals.filter((c) => c.kcal <= calorieTarget).length /
            daysWithMeals.length) * 100,
        )
      : null
  // Workout: of all days in range, % with a non-rest workout
  const workoutScore = days > 0 ? Math.round((activeDays / days) * 100) : null
  // Sleep: of days you logged, % at or above 7h
  const sleepTarget = 7
  const sleepScore =
    (sleeps ?? []).length > 0
      ? Math.round(
          (sleeps!.filter((s) => Number(s.hours) >= sleepTarget).length /
            sleeps!.length) * 100,
        )
      : null

  // Weight delta over the period (latest - first)
  const weightFirst = weights?.[0]?.weight_kg != null ? Number(weights[0].weight_kg) : null
  const weightLast =
    weights && weights.length > 0
      ? Number(weights[weights.length - 1].weight_kg)
      : null
  const weightDelta = weightFirst != null && weightLast != null ? weightLast - weightFirst : null

  // Water consistency — % of days hitting target
  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const daysHitWater = (waterLogs ?? []).filter((w) => w.glasses_count >= waterTarget).length
  const waterPct = days > 0 ? Math.round((daysHitWater / days) * 100) : 0

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        <TrackerHeader title="Analytics" subtitle={<>Last {range}</>} />

        <RangeSelector current={range} loaded={true} />

        {/* Top stats grid */}
        <section className="grid grid-cols-2 gap-3">
          <Stat
            label="Weight Δ"
            value={
              weightDelta != null
                ? `${weightDelta >= 0 ? '+' : ''}${weightDelta.toFixed(1)} kg`
                : '—'
            }
            sub={
              weightLast != null
                ? `latest ${weightLast.toFixed(1)} kg`
                : 'no weight logged'
            }
            tone={weightDelta != null && weightDelta < 0 ? 'positive' : 'neutral'}
          />
          <Stat
            label="Avg kcal/day"
            value={avgKcal > 0 ? String(avgKcal) : '—'}
            sub={`target ${calorieTarget}`}
            tone={
              avgKcal > 0 && avgKcal <= calorieTarget ? 'positive' : 'neutral'
            }
          />
          <Stat
            label="Active days"
            value={String(activeDays)}
            sub={`of ${days}`}
            tone={activeDays >= Math.round(days * 0.7) ? 'positive' : 'neutral'}
          />
          <Stat
            label="Avg sleep"
            value={avgSleep > 0 ? `${avgSleep.toFixed(1)} h` : '—'}
            sub={`water goal hit ${waterPct}%`}
            tone={avgSleep >= 7 ? 'positive' : 'neutral'}
          />
        </section>

        {/* Quick-log entry tiles for low-frequency trackers that used to live
            on the dashboard (weight + body measurements). Same tiles render
            in the unloaded shell — see QuickLogTiles defined above. */}
        <QuickLogTiles
          deltaLabel={
            weightDelta != null
              ? `${weightDelta >= 0 ? '+' : ''}${weightDelta.toFixed(1)} kg in ${range}`
              : undefined
          }
        />

        <ChartCard title="Weight">
          <WeightTrendChart
            data={(weights ?? []).map((w) => ({
              date: w.date,
              weight_kg: Number(w.weight_kg),
            }))}
            goal={goalWeight}
          />
        </ChartCard>

        <ChartCard title="Calories per day" score={caloriesScore} scoreLabel="≤ target">
          <CaloriesChart data={caloriesSeries} target={calorieTarget} />
        </ChartCard>

        <ChartCard title="Workout consistency" score={workoutScore} scoreLabel="active">
          <WorkoutGrid cells={workoutCells} />
        </ChartCard>

        <ChartCard title="Sleep" score={sleepScore} scoreLabel="≥ 7h">
          <SleepChart
            data={(sleeps ?? []).map((s) => ({
              date: s.date,
              hours: Number(s.hours),
            }))}
          />
        </ChartCard>
      </div>
    </main>
  )
}

// ----------------------------------------------------------------------------

function LogTile({
  href,
  icon: Icon,
  label,
  value,
  sub,
}: {
  href: string
  icon: typeof Scale
  label: string
  value: string
  sub: string
}) {
  return (
    <Link
      href={href}
      className="block bg-surface border border-border rounded-xl p-4 hover:border-accent/40 active:scale-95 transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-widest text-fg-muted">{label}</span>
        <Icon size={14} className="text-fg-muted" />
      </div>
      <p className="font-mono text-2xl font-bold leading-none">{value}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-fg-muted truncate">{sub}</p>
        <ChevronRight size={14} className="text-fg-muted flex-shrink-0" />
      </div>
    </Link>
  )
}

function Stat({
  label,
  value,
  sub,
  tone = 'neutral',
}: {
  label: string
  value: string
  sub?: string
  tone?: 'positive' | 'neutral'
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{label}</p>
      <p
        className={`font-mono text-2xl font-bold leading-none ${
          tone === 'positive' ? 'text-accent' : 'text-fg'
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-2 text-xs text-fg-muted">{sub}</p>}
    </div>
  )
}

function ChartCard({
  title,
  score,
  scoreLabel,
  children,
}: {
  title: string
  score?: number | null
  scoreLabel?: string
  children: React.ReactNode
}) {
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs uppercase tracking-widest text-fg-muted">{title}</h2>
        {score != null && (
          <span className="text-xs text-fg-muted">
            <span
              className={`font-mono font-semibold ${
                score >= 80 ? 'text-accent' : score >= 50 ? 'text-fg' : 'text-fg-muted'
              }`}
            >
              {score}%
            </span>
            {scoreLabel ? ` ${scoreLabel}` : ''}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}
