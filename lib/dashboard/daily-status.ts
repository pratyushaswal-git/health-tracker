import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getDashboardProfile } from '@/app/dashboard/_components/get-profile'

/**
 * One snapshot of "what's done today" for the dashboard. Consumed by the
 * contextual tip box, the celebration banner, and the share-card route, so the
 * per-tracker rules live in exactly one place.
 *
 * `done` booleans mirror the dashboard cards' completion logic:
 *   water≥target · ≥1 meal · ≥1 workout · sleep hours>0 · energy set ·
 *   meditation mins>0 · supplements all-taken (only counted if user has pills).
 */
export type DailyStatus = {
  water: { done: boolean; count: number; target: number }
  calories: { done: boolean; total: number; target: number; over: boolean }
  workout: { done: boolean; sessions: number; mins: number }
  sleep: { done: boolean; hours: number | null }
  energy: { done: boolean; level: string | null }
  meditation: { done: boolean; mins: number }
  supplements: { done: boolean; taken: number; total: number }
  /** Count of completed checks (supplements only counts when the user has pills). */
  doneCount: number
  /** 6 core checks, or 7 if the user has active supplements. */
  totalChecks: number
  allDone: boolean
}

/**
 * Wrapped in React cache() so multiple consumers within a single dashboard
 * render (tip box + celebration banner) share ONE query batch. The share-card
 * API route is a separate request and queries fresh, which is fine.
 */
export const getDailyStatus = cache(
  async (userId: string, today: string): Promise<DailyStatus> => {
    const supabase = await createClient()

    const [
      profile,
      { data: water },
      { count: mealsCount },
      { data: mealRows },
      { data: workouts },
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
        .from('meals')
        .select('calories')
        .eq('user_id', userId)
        .eq('date', today),
      supabase
        .from('workouts')
        .select('duration_mins')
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
    const waterCount = water?.glasses_count ?? 0
    const waterDone = waterCount >= waterTarget

    const calorieTarget = profile?.daily_calorie_target ?? 2290
    const calorieTotal = (mealRows ?? []).reduce(
      (s, m) => s + Number(m.calories ?? 0),
      0,
    )
    const mealsDone = (mealsCount ?? 0) > 0

    const workoutSessions = workouts?.length ?? 0
    const workoutMins = (workouts ?? []).reduce(
      (s, w) => s + (Number(w.duration_mins) || 0),
      0,
    )
    const workoutDone = workoutSessions > 0

    const sleepHours = sleep?.hours != null ? Number(sleep.hours) : null
    const sleepDone = sleepHours != null && sleepHours > 0

    const energyLevel = energy?.level ?? null
    const energyDone = energyLevel != null

    const meditationMins = (meditationRows ?? []).reduce(
      (s, r) => s + Number(r.minutes ?? 0),
      0,
    )
    const meditationDone = meditationMins > 0

    const suppTotal = suppDefs?.length ?? 0
    const suppTaken = suppTakenCount ?? 0
    const supplementsDone = suppTotal === 0 || suppTaken >= suppTotal
    const hasSupps = suppTotal > 0

    // Core 6 checks; supplements join only when the user has active pills.
    const checks = [
      waterDone,
      mealsDone,
      workoutDone,
      sleepDone,
      energyDone,
      meditationDone,
    ]
    if (hasSupps) checks.push(supplementsDone)

    const totalChecks = checks.length
    const doneCount = checks.filter(Boolean).length
    const allDone = doneCount === totalChecks

    return {
      water: { done: waterDone, count: waterCount, target: waterTarget },
      calories: {
        done: mealsDone,
        total: Math.round(calorieTotal),
        target: calorieTarget,
        over: calorieTotal > calorieTarget,
      },
      workout: { done: workoutDone, sessions: workoutSessions, mins: workoutMins },
      sleep: { done: sleepDone, hours: sleepHours },
      energy: { done: energyDone, level: energyLevel },
      meditation: { done: meditationDone, mins: meditationMins },
      supplements: { done: supplementsDone, taken: suppTaken, total: suppTotal },
      doneCount,
      totalChecks,
      allDone,
    }
  },
)
