import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

export type DashboardProfile = {
  name: string | null
  daily_calorie_target: number | null
  daily_water_glasses_target: number | null
  setup_complete: boolean | null
}

/**
 * Fetches the small slice of the profile the dashboard needs (greeting name,
 * water + calorie targets, onboarding gate).
 *
 * Wrapped in React cache() so the Greeting header, WaterCard, CaloriesCard
 * and CelebrationBanner all share ONE actual query per render — each runs its
 * own data fetch in parallel, but the profile lookup is deduplicated.
 */
export const getDashboardProfile = cache(
  async (userId: string): Promise<DashboardProfile | null> => {
    const supabase = await createClient()
    const { data } = await supabase
      .from('profiles')
      .select('name, daily_calorie_target, daily_water_glasses_target, setup_complete')
      .eq('id', userId)
      .single()
    return data
  },
)
