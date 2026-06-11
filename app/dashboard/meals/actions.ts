'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { addDays } from '@/lib/streaks'
import { ok, fail, type FormState } from '../_components/form-state'

const MEAL_TYPES = new Set(['breakfast', 'lunch', 'dinner', 'snack', 'supplement'])

export async function addMeal(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const foodId = String(formData.get('food_id') ?? '')
    const mealType = String(formData.get('meal_type') ?? 'snack')
    const servingMultiplier = Number(formData.get('serving_multiplier') ?? 1)

    if (!foodId) throw new Error('Pick a food')
    if (!MEAL_TYPES.has(mealType)) throw new Error('Invalid meal type')
    if (!Number.isFinite(servingMultiplier) || servingMultiplier <= 0 || servingMultiplier > 50) {
      throw new Error('Servings must be between 0 and 50')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: food, error: foodErr } = await supabase
      .from('foods')
      .select('name, calories, protein_g, carbs_g, fat_g, fiber_g')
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
    })

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/meals')
    revalidatePath('/dashboard')
    return ok(`Logged ${food.name}`)
  } catch (e) {
    return fail(e)
  }
}

/**
 * Re-logs every meal from yesterday onto today. Macros are recomputed fresh
 * from the current `foods` rows (not copied from yesterday's denormalised
 * values) so any edits to a food since then are reflected. Foods that have
 * since been deleted are skipped.
 */
export async function repeatYesterday(): Promise<{ ok: boolean; error?: string; count?: number }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const today = todayIST()
  const yesterday = addDays(today, -1)

  const { data: yMeals, error: yErr } = await supabase
    .from('meals')
    .select('food_id, meal_type, serving_multiplier')
    .eq('user_id', user.id)
    .eq('date', yesterday)
  if (yErr) return { ok: false, error: yErr.message }
  if (!yMeals || yMeals.length === 0) return { ok: false, error: 'No meals logged yesterday' }

  // Recompute macros from the current food rows.
  const foodIds = [...new Set(yMeals.map((m) => m.food_id))]
  const { data: foods, error: fErr } = await supabase
    .from('foods')
    .select('id, calories, protein_g, carbs_g, fat_g, fiber_g')
    .in('id', foodIds)
  if (fErr) return { ok: false, error: fErr.message }
  const foodMap = new Map((foods ?? []).map((f) => [f.id, f]))

  const rows = yMeals.flatMap((m) => {
    const food = foodMap.get(m.food_id)
    if (!food) return []
    const mult = Number(m.serving_multiplier)
    return [{
      user_id: user.id,
      food_id: m.food_id,
      date: today,
      meal_type: m.meal_type,
      serving_multiplier: mult,
      calories:  Number(food.calories)  * mult,
      protein_g: Number(food.protein_g) * mult,
      carbs_g:   Number(food.carbs_g)   * mult,
      fat_g:     Number(food.fat_g)     * mult,
      fiber_g:   Number(food.fiber_g)   * mult,
    }]
  })
  if (rows.length === 0) return { ok: false, error: "Yesterday's foods are no longer available" }

  const { error } = await supabase.from('meals').insert(rows)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/dashboard/meals')
  revalidatePath('/dashboard')
  return { ok: true, count: rows.length }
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
