'use server'

import { cache } from 'react'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

// Deduplicates the foods fetch within a single server render — if anything
// else on this page also calls getFoods, Supabase is only hit once.
export const getFoods = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase
    .from('foods')
    .select('id, name, brand, category, serving_description, calories')
    .order('name')
  return data ?? []
})

export type SimpleFood = {
  id: string
  name: string
  brand: string | null
  category: string | null
  serving_description: string | null
  calories: number
}

// ----------------------------------------------------------------------------
// Favorites
// ----------------------------------------------------------------------------

/** The current user's starred food ids (cached per render). */
export const getFavoriteIds = cache(async (): Promise<string[]> => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  const { data } = await supabase
    .from('food_favorites')
    .select('food_id')
    .eq('user_id', user.id)
  return (data ?? []).map((r) => r.food_id)
})

/**
 * Toggles a food's favorite state for the current user. `next` is the desired
 * state (true = favorite). Idempotent: inserting an existing favorite is a
 * no-op via the (user_id, food_id) primary key.
 */
export async function toggleFavorite(
  foodId: string,
  next: boolean,
): Promise<{ ok: boolean; error?: string }> {
  if (!foodId) return { ok: false, error: 'Missing food' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  if (next) {
    const { error } = await supabase
      .from('food_favorites')
      .upsert({ user_id: user.id, food_id: foodId }, { onConflict: 'user_id,food_id' })
    if (error) return { ok: false, error: error.message }
  } else {
    const { error } = await supabase
      .from('food_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('food_id', foodId)
    if (error) return { ok: false, error: error.message }
  }

  revalidatePath('/dashboard/meals')
  return { ok: true }
}

type CreateCustomFoodInput = {
  name: string
  brand?: string | null
  category?: string | null
  serving_size_g: number
  serving_description?: string | null
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  notes?: string | null
}

export async function createCustomFood(
  input: CreateCustomFoodInput,
): Promise<{ ok: boolean; food?: SimpleFood; error?: string }> {
  try {
    const name = input.name?.trim() ?? ''
    if (!name) throw new Error('Name is required')
    if (name.length > 120) throw new Error('Name is too long (max 120)')
    if ((input.brand?.length ?? 0) > 120) throw new Error('Brand is too long (max 120)')
    if ((input.serving_description?.length ?? 0) > 120) throw new Error('Serving description is too long (max 120)')
    if ((input.notes?.length ?? 0) > 500) throw new Error('Notes are too long (max 500)')
    if (!Number.isFinite(input.serving_size_g) || input.serving_size_g <= 0) {
      throw new Error('Serving size must be > 0')
    }
    if (!Number.isFinite(input.calories) || input.calories < 0) {
      throw new Error('Calories must be ≥ 0')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('foods')
      .insert({
        name,
        brand: input.brand?.trim() || null,
        category: input.category?.trim() || null,
        serving_size_g: input.serving_size_g,
        serving_description: input.serving_description?.trim() || null,
        calories: input.calories,
        protein_g: input.protein_g ?? 0,
        carbs_g: input.carbs_g ?? 0,
        fat_g: input.fat_g ?? 0,
        fiber_g: input.fiber_g ?? 0,
        notes: input.notes?.trim() || null,
        is_custom: true,
        created_by: user.id,
      })
      .select('id, name, brand, category, serving_description, calories')
      .single()

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/meals')
    return { ok: true, food: data as SimpleFood }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

// ============================================================================
// USDA FoodData Central
// ============================================================================
// Docs: https://fdc.nal.usda.gov/api-guide.html
// Nutrient IDs we care about (per 100g for Foundation/SR; label-scaled for Branded):
//   1008 Energy (kcal), 1003 Protein, 1005 Carbs, 1004 Fat, 1079 Fiber

export type UsdaSearchHit = {
  fdcId: number
  description: string
  brandName: string | null
  dataType: string
  // Per-100g (or per-serving for Branded after scaling) macros
  serving_size_g: number
  serving_description: string | null
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
}

const USDA_NUTRIENT_IDS = {
  calories: 1008,
  protein: 1003,
  carbs: 1005,
  fat: 1004,
  fiber: 1079,
} as const

type UsdaApiNutrient = {
  nutrientId?: number
  nutrientNumber?: string
  value?: number
  amount?: number
}

type UsdaApiFood = {
  fdcId: number
  description: string
  brandName?: string
  brandOwner?: string
  dataType?: string
  servingSize?: number
  servingSizeUnit?: string
  householdServingFullText?: string
  foodNutrients?: UsdaApiNutrient[]
}

function pickNutrient(nutrients: UsdaApiNutrient[], id: number): number {
  for (const n of nutrients) {
    if (n.nutrientId === id) return Number(n.value ?? n.amount ?? 0)
  }
  return 0
}

function mapUsdaHit(food: UsdaApiFood): UsdaSearchHit {
  const nutrients = food.foodNutrients ?? []
  // USDA nutrients are per 100g for Foundation/SR/Survey. For Branded, the
  // values returned are also per 100g unless `labelNutrients` are present —
  // we keep things consistent by using per-100g across all data types and
  // letting the user pick a serving size.
  const per100 = {
    calories: pickNutrient(nutrients, USDA_NUTRIENT_IDS.calories),
    protein:  pickNutrient(nutrients, USDA_NUTRIENT_IDS.protein),
    carbs:    pickNutrient(nutrients, USDA_NUTRIENT_IDS.carbs),
    fat:      pickNutrient(nutrients, USDA_NUTRIENT_IDS.fat),
    fiber:    pickNutrient(nutrients, USDA_NUTRIENT_IDS.fiber),
  }

  // Branded foods often advertise a household serving — surface it as a hint.
  const householdServing = food.householdServingFullText?.trim() || null
  const servingHint =
    householdServing
    ?? (food.servingSize && food.servingSizeUnit
        ? `${food.servingSize}${food.servingSizeUnit}`
        : null)

  return {
    fdcId: food.fdcId,
    description: food.description,
    brandName: food.brandName ?? food.brandOwner ?? null,
    dataType: food.dataType ?? 'Unknown',
    serving_size_g: 100,
    serving_description: servingHint ?? '100g',
    calories: per100.calories,
    protein_g: per100.protein,
    carbs_g: per100.carbs,
    fat_g: per100.fat,
    fiber_g: per100.fiber,
  }
}

export async function searchUsda(
  query: string,
): Promise<{ ok: boolean; hits?: UsdaSearchHit[]; error?: string }> {
  try {
    const q = query.trim()
    if (!q) return { ok: true, hits: [] }

    const apiKey = process.env.USDA_API_KEY
    if (!apiKey) throw new Error('USDA_API_KEY not configured')

    const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search')
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('query', q)
    url.searchParams.set('pageSize', '10')
    // Prefer well-curated entries first; Branded last (often noisy).
    url.searchParams.set('dataType', 'Foundation,SR Legacy,Survey (FNDDS),Branded')

    const res = await fetch(url.toString(), { cache: 'no-store' })
    if (!res.ok) throw new Error(`USDA API ${res.status}`)

    const data = (await res.json()) as { foods?: UsdaApiFood[] }
    const hits = (data.foods ?? []).map(mapUsdaHit)
    return { ok: true, hits }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

export async function importUsdaFood(
  hit: UsdaSearchHit,
  category?: string | null,
): Promise<{ ok: boolean; food?: SimpleFood; error?: string }> {
  // Reuse the custom-food path so RLS, denormalisation, and revalidation are
  // identical to manual entry. The serving is fixed at 100g — multiplier on
  // the meal row handles everything else.
  return createCustomFood({
    name: hit.description,
    brand: hit.brandName,
    category: category ?? null,
    serving_size_g: hit.serving_size_g,
    serving_description: hit.serving_description,
    calories: hit.calories,
    protein_g: hit.protein_g,
    carbs_g: hit.carbs_g,
    fat_g: hit.fat_g,
    fiber_g: hit.fiber_g,
    notes: `Imported from USDA FoodData Central (fdcId ${hit.fdcId}, ${hit.dataType})`,
  })
}
