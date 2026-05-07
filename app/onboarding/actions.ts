'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { calculate, type Sex, type ActivityLevel, type FitnessGoal } from '@/lib/calculations'

export type OnboardingState = {
  error: string | null
}

export async function completeOnboarding(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const name          = String(formData.get('name') ?? '').trim() || null
    const age           = parseInt(String(formData.get('age') ?? ''), 10)
    const sex           = formData.get('sex') as Sex
    const weightKg      = parseFloat(String(formData.get('weightKg') ?? ''))
    const heightCm      = parseFloat(String(formData.get('heightCm') ?? ''))
    const fitnessGoal   = formData.get('fitnessGoal') as FitnessGoal
    const activityLevel = formData.get('activityLevel') as ActivityLevel

    if (!age || !sex || !weightKg || !heightCm || !fitnessGoal || !activityLevel) {
      throw new Error('Please fill in all fields')
    }

    // Calculate server-side — never trust client-computed targets
    const result = calculate({ weightKg, heightCm, age, sex, activityLevel, fitnessGoal })

    const { error } = await supabase
      .from('profiles')
      .update({
        name,
        age,
        sex,
        height_cm:                  heightCm,
        weight_kg_starting:         weightKg,
        activity_level:             activityLevel,
        fitness_goal:               fitnessGoal,
        daily_calorie_target:       result.calories,
        daily_protein_target:       result.proteinG,
        daily_carbs_target:         result.carbsG,
        daily_fat_target:           result.fatG,
        daily_water_glasses_target: result.waterGlasses,
        setup_complete:             true,
      })
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard')
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Something went wrong' }
  }

  redirect('/dashboard')
}
