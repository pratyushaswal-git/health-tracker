'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

export async function addMeal(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const foodId = String(formData.get('food_id') ?? '')
    const mealType = String(formData.get('meal_type') ?? 'snack')
    const servingMultiplier = Number(formData.get('serving_multiplier') ?? 1)

    if (!foodId) throw new Error('Pick a food')
    if (!Number.isFinite(servingMultiplier) || servingMultiplier <= 0) {
      throw new Error('Servings must be > 0')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: food, error: foodErr } = await supabase
      .from('foods')
      .select('name, calories, protein_g, carbs_g, fat_g, fiber_g, iron_mg, calcium_mg, b12_mcg, zinc_mg')
      .eq('id', foodId)
      .single()
    if (foodErr || !food) throw new Error('Food not found')

    const { error } = await supabase.from('meals').insert({
      user_id: user.id,
      food_id: foodId,
      date: todayIST(),
      meal_type: mealType,
      serving_multiplier: servingMultiplier,
      calories:    Number(food.calories)    * servingMultiplier,
      protein_g:   Number(food.protein_g)   * servingMultiplier,
      carbs_g:     Number(food.carbs_g)     * servingMultiplier,
      fat_g:       Number(food.fat_g)       * servingMultiplier,
      fiber_g:     Number(food.fiber_g)     * servingMultiplier,
      iron_mg:     Number(food.iron_mg     ?? 0) * servingMultiplier,
      calcium_mg:  Number(food.calcium_mg  ?? 0) * servingMultiplier,
      b12_mcg:     Number(food.b12_mcg     ?? 0) * servingMultiplier,
      zinc_mg:     Number(food.zinc_mg     ?? 0) * servingMultiplier,
    })

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/meals')
    revalidatePath('/dashboard')
    return ok(`Logged ${food.name}`)
  } catch (e) {
    return fail(e)
  }
}

export async function deleteMeal(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!id) return { ok: false, error: 'Missing id' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('meals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/dashboard/meals')
  revalidatePath('/dashboard')
  return { ok: true }
}
