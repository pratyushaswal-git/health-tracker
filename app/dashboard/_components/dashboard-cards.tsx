import Link from 'next/link'
import { Droplet, Flame, Dumbbell, Moon, Scale, Ruler, Zap, Brain, Pill } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { CountUp } from './count-up'
import { getDashboardProfile } from './get-profile'

// ---- Skeleton shown by each Suspense boundary while data loads --------------

export function CardSkeleton() {
  return (
    <div className="rounded-xl min-h-[110px] border border-border animate-shimmer" />
  )
}

export function WideCardSkeleton() {
  return (
    <div className="col-span-2 rounded-xl min-h-[110px] border border-border animate-shimmer" />
  )
}

// ---- Shared presentational card ---------------------------------------------

type CardUIProps = {
  label: string
  icon: typeof Droplet
  value: string
  unit: string
  href?: string
  progress?: number
  complete?: boolean
  overTarget?: boolean
}

function CardUI({ label, icon: Icon, value, unit, href, progress, complete, overTarget }: CardUIProps) {
  const inner = (
    <div
      className={`rounded-xl p-4 min-h-[110px] flex flex-col justify-between border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(0,0,0,0.45)] ${
        overTarget
          ? 'bg-red-500/5 border-red-500/50 hover:border-red-500'
          : complete
            ? 'bg-accent/5 border-accent/50 hover:border-accent'
            : 'bg-surface border-border hover:border-accent/40'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs uppercase tracking-widest truncate ${
            overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'
          }`}
        >
          {label}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Over-target lives in the header so the body height never changes. */}
          {overTarget && (
            <span className="text-[9px] uppercase tracking-widest font-bold text-red-400 bg-red-500/10 border border-red-500/40 rounded px-1.5 py-0.5 leading-none">
              Over
            </span>
          )}
          <Icon
            size={16}
            className={overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'}
            fill={complete || overTarget ? 'currentColor' : 'none'}
            strokeWidth={complete || overTarget ? 0 : 2}
          />
        </div>
      </div>
      <div>
        {/* Number on its own line; unit stacked beneath and truncated so a
            4-digit value (e.g. calories) can never wrap and grow the card. */}
        <CountUp
          value={value}
          className="block font-mono text-3xl font-bold leading-none tabular-nums"
        />
        <span
          className={`block mt-1 text-xs truncate ${overTarget ? 'text-red-400' : 'text-fg-muted'}`}
        >
          {unit}
        </span>
        {progress !== undefined && (
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg">
            <div
              className={`h-full transition-all duration-300 ${overTarget ? 'bg-red-500' : 'bg-accent'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  )
  return href ? (
    <Link href={href} className="block active:scale-95 active:opacity-80 transition-transform duration-100">
      {inner}
    </Link>
  ) : (
    <div>{inner}</div>
  )
}

// ---- Individual async card components ---------------------------------------

export async function WaterCard({
  userId, today,
}: {
  userId: string; today: string
}) {
  const supabase = await createClient()
  // Profile (for the target) + today's water run in parallel; the profile
  // query is deduped via cache() with the other cards that need it.
  const [profile, { data: water }] = await Promise.all([
    getDashboardProfile(userId),
    supabase
      .from('water_logs')
      .select('glasses_count')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle(),
  ])

  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const count = water?.glasses_count ?? 0
  return (
    <CardUI
      label="Water"
      icon={Droplet}
      value={String(count)}
      unit={`/ ${waterTarget} glasses`}
      href="/dashboard/water"
      progress={Math.min(100, (count / waterTarget) * 100)}
      complete={count >= waterTarget}
    />
  )
}

export async function CaloriesCard({
  userId, today,
}: {
  userId: string; today: string
}) {
  const supabase = await createClient()
  const [profile, { data: meals }] = await Promise.all([
    getDashboardProfile(userId),
    supabase
      .from('meals')
      .select('calories')
      .eq('user_id', userId)
      .eq('date', today),
  ])

  const calorieTarget = profile?.daily_calorie_target ?? 2290
  const total = (meals ?? []).reduce((sum, m) => sum + Number(m.calories ?? 0), 0)
  const over = total > calorieTarget
  return (
    <CardUI
      label="Calories"
      icon={Flame}
      value={Math.round(total).toString()}
      unit={`/ ${calorieTarget} kcal`}
      href="/dashboard/meals"
      progress={Math.min(100, (total / calorieTarget) * 100)}
      complete={(meals?.length ?? 0) > 0}
      overTarget={over}
    />
  )
}

export async function WorkoutCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: workouts } = await supabase
    .from('workouts')
    .select('type, duration_mins')
    .eq('user_id', userId)
    .eq('date', today)
    .order('created_at', { ascending: false })

  const count = workouts?.length ?? 0
  const totalMins = (workouts ?? []).reduce((s, w) => s + (Number(w.duration_mins) || 0), 0)
  const hasDuration = totalMins > 0
  return (
    <CardUI
      label="Workout"
      icon={Dumbbell}
      value={count === 0 ? '—' : hasDuration ? String(totalMins) : String(count)}
      unit={
        count === 0
          ? 'not logged'
          : hasDuration
            ? `mins · ${count} session${count === 1 ? '' : 's'}`
            : `session${count === 1 ? '' : 's'}`
      }
      href="/dashboard/workout"
      complete={count > 0}
    />
  )
}

export async function SleepCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: sleep } = await supabase
    .from('sleep_logs')
    .select('hours')
    .eq('user_id', userId)
    .eq('date', today)
    .maybeSingle()

  const hours = sleep?.hours
  return (
    <CardUI
      label="Sleep"
      icon={Moon}
      value={hours ? String(hours) : '—'}
      unit="hours"
      href="/dashboard/sleep"
      complete={hours != null && Number(hours) > 0}
    />
  )
}

export async function WeightCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: weight } = await supabase
    .from('weight_logs')
    .select('weight_kg, date')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle()

  const complete = weight?.date === today
  return (
    <CardUI
      label="Weight"
      icon={Scale}
      value={weight?.weight_kg ? String(weight.weight_kg) : '—'}
      unit={complete ? 'kg today' : 'kg'}
      href="/dashboard/weight"
      complete={complete}
    />
  )
}

export async function BodyCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: measurement } = await supabase
    .from('measurements')
    .select('waist_cm, date')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle()

  const complete = measurement?.date === today
  return (
    <CardUI
      label="Body"
      icon={Ruler}
      value={measurement?.waist_cm != null ? Number(measurement.waist_cm).toFixed(1) : '—'}
      unit={complete ? 'cm waist (today)' : measurement?.waist_cm != null ? 'cm waist' : 'measurements'}
      href="/dashboard/measurements"
      complete={complete}
    />
  )
}

export async function EnergyCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: energy } = await supabase
    .from('energy_logs')
    .select('level')
    .eq('user_id', userId)
    .eq('date', today)
    .maybeSingle()

  const level = energy?.level
  return (
    <CardUI
      label="Energy"
      icon={Zap}
      value={level ? level.charAt(0).toUpperCase() + level.slice(1) : '—'}
      unit={level ? 'today' : 'not logged'}
      href="/dashboard/energy"
      complete={level != null}
    />
  )
}

export async function MeditationCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const { data: sessions } = await supabase
    .from('meditation_logs')
    .select('minutes')
    .eq('user_id', userId)
    .eq('date', today)

  const total = (sessions ?? []).reduce((s, r) => s + Number(r.minutes ?? 0), 0)
  return (
    <CardUI
      label="Meditation"
      icon={Brain}
      value={total > 0 ? String(total) : '—'}
      unit={total > 0 ? 'mins today' : 'not logged'}
      href="/dashboard/meditation"
      complete={total > 0}
    />
  )
}

export async function SupplementsCard({ userId, today }: { userId: string; today: string }) {
  const supabase = await createClient()
  const [{ data: defs }, { data: logs }] = await Promise.all([
    supabase
      .from('supplement_definitions')
      .select('id')
      .eq('user_id', userId)
      .eq('is_active', true),
    supabase
      .from('supplement_logs')
      .select('id')
      .eq('user_id', userId)
      .eq('date', today),
  ])

  const total = defs?.length ?? 0
  const taken = logs?.length ?? 0
  const complete = total > 0 && taken === total

  return (
    <CardUI
      label="Supplements"
      icon={Pill}
      value={total === 0 ? '—' : String(taken)}
      unit={total === 0 ? 'not set up' : complete ? `/ ${total} all taken` : `/ ${total} taken`}
      href="/dashboard/supplements"
      progress={total > 0 ? Math.round((taken / total) * 100) : undefined}
      complete={complete}
    />
  )
}
