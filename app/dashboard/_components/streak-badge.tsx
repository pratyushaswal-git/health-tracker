import { Flame } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { addDays, allInDates, streakFromDates } from '@/lib/streaks'
import { getDashboardProfile } from './get-profile'

const WINDOW_DAYS = 90

/**
 * Server component rendering the current "all-in" streak as a flame pill next
 * to the greeting. An all-in day = water target hit + meal + workout + sleep +
 * energy + meditation all logged (supplements excluded — see lib/streaks.ts).
 *
 * Runs its own 6 parallel, index-backed queries over a 90-day window. Lives in
 * its own Suspense boundary on the dashboard so it never blocks the card grid.
 * Renders nothing if the current streak is 0.
 */
export async function StreakBadge({ userId }: { userId: string }) {
  const supabase = await createClient()
  const today = todayIST()
  const start = addDays(today, -(WINDOW_DAYS - 1))

  const [
    profile,
    { data: water },
    { data: meals },
    { data: workouts },
    { data: sleeps },
    { data: energy },
    { data: meditation },
  ] = await Promise.all([
    getDashboardProfile(userId),
    supabase.from('water_logs').select('date, glasses_count').eq('user_id', userId).gte('date', start),
    supabase.from('meals').select('date').eq('user_id', userId).gte('date', start),
    supabase.from('workouts').select('date').eq('user_id', userId).gte('date', start),
    supabase.from('sleep_logs').select('date, hours').eq('user_id', userId).gte('date', start),
    supabase.from('energy_logs').select('date').eq('user_id', userId).gte('date', start),
    supabase.from('meditation_logs').select('date, minutes').eq('user_id', userId).gte('date', start),
  ])

  const waterTarget = profile?.daily_water_glasses_target ?? 16

  const sets = {
    water: new Set((water ?? []).filter((r) => r.glasses_count >= waterTarget).map((r) => r.date)),
    meals: new Set((meals ?? []).map((r) => r.date)),
    workout: new Set((workouts ?? []).map((r) => r.date)),
    sleep: new Set((sleeps ?? []).filter((r) => Number(r.hours) > 0).map((r) => r.date)),
    energy: new Set((energy ?? []).map((r) => r.date)),
    meditation: new Set((meditation ?? []).filter((r) => Number(r.minutes) > 0).map((r) => r.date)),
  }

  const { current } = streakFromDates(allInDates(sets), today)

  if (current < 1) return null

  return (
    <div
      className="flex items-center gap-1.5 bg-accent/10 border border-accent/40 rounded-full px-3 py-1.5 shrink-0 animate-celebrate"
      title={`${current}-day all-in streak`}
    >
      <Flame size={16} className="text-accent" fill="currentColor" strokeWidth={0} />
      <span className="font-mono text-sm font-bold text-accent leading-none">{current}</span>
    </div>
  )
}
