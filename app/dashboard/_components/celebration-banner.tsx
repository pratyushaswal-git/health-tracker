import { createClient } from '@/lib/supabase/server'
import { CelebrationClient } from './celebration-client'
import { getDashboardProfile } from './get-profile'

/**
 * Server component — renders a celebratory line below the dashboard cards
 * IF AND ONLY IF every daily check-in is complete for today.
 *
 * "Daily check-ins" mirrors the dashboard cards (post-Task-4, no weight/body):
 *   • Water goal hit
 *   • At least one meal logged
 *   • Workout logged (any type, incl. rest)
 *   • Sleep logged
 *   • Energy logged
 *   • Meditation done (any minutes today)
 *   • Supplements: all active pills checked off (skipped if user has no pills)
 *
 * No state, no persistence — purely derived from today's data. Refreshing
 * recomputes from the DB.
 */
export async function CelebrationBanner({
  userId,
  today,
}: {
  userId: string
  today: string
}) {
  const supabase = await createClient()

  const [
    profile,
    { data: water },
    { count: mealsCount },
    { count: workoutsCount },
    { data: sleep },
    { data: energy },
    { data: meditationRows },
    { data: suppDefs },
    { count: suppTakenCount },
  ] = await Promise.all([
    getDashboardProfile(userId),
    supabase
      .from('water_logs')
      .select('glasses_count')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('meals')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('date', today),
    supabase
      .from('workouts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('date', today),
    supabase
      .from('sleep_logs')
      .select('hours')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('energy_logs')
      .select('level')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('meditation_logs')
      .select('minutes')
      .eq('user_id', userId)
      .eq('date', today),
    supabase
      .from('supplement_definitions')
      .select('id')
      .eq('user_id', userId)
      .eq('is_active', true),
    supabase
      .from('supplement_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('date', today),
  ])

  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const waterOk = (water?.glasses_count ?? 0) >= waterTarget
  const mealsOk = (mealsCount ?? 0) > 0
  const workoutOk = (workoutsCount ?? 0) > 0
  const sleepOk = sleep?.hours != null && Number(sleep.hours) > 0
  const energyOk = energy?.level != null
  const meditationOk = (meditationRows ?? []).reduce(
    (s, r) => s + Number(r.minutes ?? 0),
    0,
  ) > 0

  // Supplements: only required if the user has set up any active pills.
  // If they haven't, this isn't a check-in to gate the celebration on.
  const totalSupps = suppDefs?.length ?? 0
  const supplementsOk = totalSupps === 0 || (suppTakenCount ?? 0) >= totalSupps

  const allDone =
    waterOk &&
    mealsOk &&
    workoutOk &&
    sleepOk &&
    energyOk &&
    meditationOk &&
    supplementsOk

  if (!allDone) return null

  return (
    <CelebrationClient>
      <div className="mt-8 rounded-xl border border-accent/40 bg-accent/10 px-5 py-4 text-center animate-celebrate animate-goal-glow">
        <p className="text-sm font-semibold text-accent tracking-wide">
          🔥 All in for today. Well done.
        </p>
        <p className="mt-1 text-xs text-fg-muted">
          Every daily check-in complete. See you tomorrow.
        </p>
      </div>
    </CelebrationClient>
  )
}
