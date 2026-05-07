import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Droplet, Flame, Dumbbell, Moon, Scale, Ruler, Zap, Brain } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  // Fetch today's data in parallel
  const [
    { data: profile },
    { data: water },
    { data: meals },
    { data: workouts },
    { data: sleep },
    { data: weight },
    { data: measurement },
    { data: energy },
    { data: meditation },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('name, daily_calorie_target, daily_water_glasses_target, setup_complete')
      .eq('id', user.id)
      .single(),
    supabase
      .from('water_logs')
      .select('glasses_count')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('meals')
      .select('calories')
      .eq('user_id', user.id)
      .eq('date', today),
    supabase
      .from('workouts')
      .select('type, duration_mins')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('created_at', { ascending: false }),
    supabase
      .from('sleep_logs')
      .select('hours')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('weight_logs')
      .select('weight_kg, date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('measurements')
      .select('waist_cm, chest_cm, arms_cm, date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('energy_logs')
      .select('level')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('meditation_logs')
      .select('minutes')
      .eq('user_id', user.id)
      .eq('date', today),
  ])

  // Route new users to onboarding before they see the dashboard
  if (profile && profile.setup_complete === false) {
    redirect('/onboarding')
  }

  const meditationTotal = (meditation ?? []).reduce((s, r) => s + Number(r.minutes ?? 0), 0)

  // Aggregate today's workouts. We surface total minutes and session count,
  // not the latest one — Pratyush asked for this so it reflects effort across
  // the whole day (e.g. yoga + strength).
  const workoutCount = workouts?.length ?? 0
  const workoutTotalMins = (workouts ?? []).reduce(
    (s, w) => s + (Number(w.duration_mins) || 0),
    0,
  )
  const workoutHasAnyDuration = workoutTotalMins > 0

  const greetingName = profile?.name ?? user.email?.split('@')[0] ?? 'there'
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  })

  const waterCount = water?.glasses_count ?? 0
  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const calorieTotal = meals?.reduce((sum, m) => sum + Number(m.calories ?? 0), 0) ?? 0
  const calorieTarget = profile?.daily_calorie_target ?? 2290

  // "Complete" criteria — drives the filled-icon "logged today" indicator.
  // Water is goal-based; the rest just check that *something* was logged today.
  const waterComplete = waterCount >= waterTarget
  const caloriesComplete = (meals?.length ?? 0) > 0
  const workoutComplete = (workouts?.length ?? 0) > 0
  const sleepComplete = sleep?.hours != null && Number(sleep.hours) > 0
  const weightComplete = weight?.date === today
  const bodyComplete = measurement?.date === today
  const energyComplete = energy?.level != null
  const meditationComplete = meditationTotal > 0

  const caloriesOverTarget = calorieTotal > calorieTarget

  type Card = {
    label: string
    icon: typeof Droplet
    value: string
    unit: string
    href?: string
    progress?: number
    complete?: boolean
    /** When true, the progress bar turns red and an OVER TARGET badge is shown. */
    overTarget?: boolean
  }
  const cards: Card[] = [
    {
      label: 'Water',
      icon: Droplet,
      value: String(waterCount),
      unit: `/ ${waterTarget} glasses`,
      href: '/dashboard/water',
      progress: Math.min(100, (waterCount / waterTarget) * 100),
      complete: waterComplete,
    },
    {
      label: 'Calories',
      icon: Flame,
      value: Math.round(calorieTotal).toString(),
      unit: `/ ${calorieTarget} kcal`,
      href: '/dashboard/meals',
      progress: Math.min(100, (calorieTotal / calorieTarget) * 100),
      complete: caloriesComplete,
      overTarget: caloriesOverTarget,
    },
    {
      label: 'Workout',
      icon: Dumbbell,
      value: workoutCount === 0
        ? '—'
        : workoutHasAnyDuration
          ? String(workoutTotalMins)
          : String(workoutCount),
      unit: workoutCount === 0
        ? 'not logged'
        : workoutHasAnyDuration
          ? `mins · ${workoutCount} session${workoutCount === 1 ? '' : 's'}`
          : `session${workoutCount === 1 ? '' : 's'}`,
      href: '/dashboard/workout',
      complete: workoutComplete,
    },
    {
      label: 'Sleep',
      icon: Moon,
      value: sleep?.hours ? String(sleep.hours) : '—',
      unit: 'hours',
      href: '/dashboard/sleep',
      complete: sleepComplete,
    },
    {
      label: 'Weight',
      icon: Scale,
      value: weight?.weight_kg ? String(weight.weight_kg) : '—',
      unit: weightComplete ? 'kg today' : 'kg',
      href: '/dashboard/weight',
      complete: weightComplete,
    },
    {
      label: 'Body',
      icon: Ruler,
      value: measurement?.waist_cm != null ? Number(measurement.waist_cm).toFixed(1) : '—',
      unit: bodyComplete
        ? 'cm waist (today)'
        : measurement?.waist_cm != null
          ? 'cm waist'
          : 'measurements',
      href: '/dashboard/measurements',
      complete: bodyComplete,
    },
    {
      label: 'Energy',
      icon: Zap,
      value: energy?.level
        ? energy.level.charAt(0).toUpperCase() + energy.level.slice(1)
        : '—',
      unit: energy?.level ? 'today' : 'not logged',
      href: '/dashboard/energy',
      complete: energyComplete,
    },
    {
      label: 'Meditation',
      icon: Brain,
      value: meditationTotal > 0 ? String(meditationTotal) : '—',
      unit: meditationTotal > 0 ? 'mins today' : 'not logged',
      href: '/dashboard/meditation',
      complete: meditationComplete,
    },
  ]

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{todayLabel}</p>
          <h1 className="text-3xl font-bold tracking-tight">Hey, {greetingName}.</h1>
        </header>

        <section className="grid grid-cols-2 gap-3">
          {cards.map(({ icon: Icon, label, value, unit, href, progress, complete, overTarget }) => {
            // Border/icon use the "complete" state; over-target paints the
            // bar red and adds an OVER TARGET badge.
            const inner = (
              <div
                className={`rounded-xl p-4 min-h-[110px] flex flex-col justify-between border transition-colors ${
                  overTarget
                    ? 'bg-red-500/5 border-red-500/50 hover:border-red-500'
                    : complete
                      ? 'bg-accent/5 border-accent/50 hover:border-accent'
                      : 'bg-surface border-border hover:border-accent/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs uppercase tracking-widest ${
                      overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'
                    }`}
                  >
                    {label}
                  </span>
                  <Icon
                    size={16}
                    className={overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'}
                    fill={complete || overTarget ? 'currentColor' : 'none'}
                    strokeWidth={complete || overTarget ? 0 : 2}
                  />
                </div>
                <div>
                  <div>
                    <span className="font-mono text-3xl font-bold leading-none">{value}</span>
                    <span className="text-xs text-fg-muted ml-2">{unit}</span>
                  </div>
                  {progress !== undefined && (
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg">
                      <div
                        className={`h-full transition-all duration-300 ${
                          overTarget ? 'bg-red-500' : 'bg-accent'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                  {overTarget && (
                    <p className="mt-2 text-[10px] uppercase tracking-widest text-red-400 font-semibold">
                      Over target
                    </p>
                  )}
                </div>
              </div>
            )
            return href ? (
              <Link key={label} href={href} className="block active:scale-95 active:opacity-80 transition-transform duration-100">
                {inner}
              </Link>
            ) : (
              <div key={label}>{inner}</div>
            )
          })}
        </section>

        <p className="mt-10 text-xs text-fg-muted text-center">
          More trackers coming soon.
        </p>
      </div>
    </main>
  )
}
