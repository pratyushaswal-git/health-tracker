import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Droplet, Flame, Dumbbell, Moon, Scale, Ruler, Zap, Brain } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { signout } from '@/app/(auth)/actions'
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
      .select('name, daily_calorie_target, daily_water_glasses_target')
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

  const meditationTotal = (meditation ?? []).reduce((s, r) => s + Number(r.minutes ?? 0), 0)

  // Pick first non-rest workout, fall back to first row
  const workout = (workouts ?? []).find((w) => w.type !== 'rest') ?? workouts?.[0] ?? null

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

  type Card = {
    label: string
    icon: typeof Droplet
    value: string
    unit: string
    href?: string
    progress?: number
  }
  const cards: Card[] = [
    {
      label: 'Water',
      icon: Droplet,
      value: String(waterCount),
      unit: `/ ${waterTarget} glasses`,
      href: '/dashboard/water',
      progress: Math.min(100, (waterCount / waterTarget) * 100),
    },
    {
      label: 'Calories',
      icon: Flame,
      value: Math.round(calorieTotal).toString(),
      unit: `/ ${calorieTarget} kcal`,
      href: '/dashboard/meals',
      progress: Math.min(100, (calorieTotal / calorieTarget) * 100),
    },
    {
      label: 'Workout',
      icon: Dumbbell,
      value: workout ? String(workout.duration_mins ?? 0) : '—',
      unit: workout?.type ?? 'not logged',
      href: '/dashboard/workout',
    },
    {
      label: 'Sleep',
      icon: Moon,
      value: sleep?.hours ? String(sleep.hours) : '—',
      unit: 'hours',
      href: '/dashboard/sleep',
    },
    {
      label: 'Weight',
      icon: Scale,
      value: weight?.weight_kg ? String(weight.weight_kg) : '—',
      unit: 'kg',
      href: '/dashboard/weight',
    },
    {
      label: 'Body',
      icon: Ruler,
      value: measurement?.waist_cm != null ? Number(measurement.waist_cm).toFixed(1) : '—',
      unit: measurement?.waist_cm != null ? 'cm waist' : 'measurements',
      href: '/dashboard/measurements',
    },
    {
      label: 'Energy',
      icon: Zap,
      value: energy?.level
        ? energy.level.charAt(0).toUpperCase() + energy.level.slice(1)
        : '—',
      unit: energy?.level ? 'today' : 'not logged',
      href: '/dashboard/energy',
    },
    {
      label: 'Meditation',
      icon: Brain,
      value: meditationTotal > 0 ? String(meditationTotal) : '—',
      unit: meditationTotal > 0 ? 'mins today' : 'not logged',
      href: '/dashboard/meditation',
    },
  ]

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <header className="flex items-start justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{todayLabel}</p>
            <h1 className="text-3xl font-bold tracking-tight">Hey, {greetingName}.</h1>
          </div>
          <form action={signout}>
            <button
              type="submit"
              className="text-xs uppercase tracking-widest text-fg-muted hover:text-fg transition-colors"
            >
              Sign out
            </button>
          </form>
        </header>

        <section className="grid grid-cols-2 gap-3">
          {cards.map(({ icon: Icon, label, value, unit, href, progress }) => {
            const inner = (
              <div className="bg-surface border border-border rounded-xl p-4 min-h-[110px] flex flex-col justify-between hover:border-accent/40 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-fg-muted">{label}</span>
                  <Icon size={16} className="text-fg-muted" />
                </div>
                <div>
                  <div>
                    <span className="font-mono text-3xl font-bold leading-none">{value}</span>
                    <span className="text-xs text-fg-muted ml-2">{unit}</span>
                  </div>
                  {progress !== undefined && (
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg">
                      <div
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
            return href ? (
              <Link key={label} href={href} className="block">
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
