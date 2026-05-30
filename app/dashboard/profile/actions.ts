'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { ok, fail, type FormState } from '../_components/form-state'
import { calculate, type Sex, type ActivityLevel, type FitnessGoal } from '@/lib/calculations'

function parseInt_(v: FormDataEntryValue | null, fallback: number): number {
  const n = Number(String(v ?? '').trim())
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback
}

function parseFloat_(v: FormDataEntryValue | null, fallback: number): number {
  const n = Number(String(v ?? '').trim())
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function parseOptionalNum(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? '').trim()
  if (!s) return null
  const n = Number(s)
  if (!Number.isFinite(n) || n <= 0 || n > 1000) {
    throw new Error('Invalid number')
  }
  return n
}

/**
 * Profile is split across sub-pages (account / targets / body / goals).
 * Each sub-form submits only its own fields, so we have one action per
 * section that updates exactly the relevant columns. This avoids the bug
 * where a missing field would overwrite an existing column with a default.
 */

export async function updateAccount(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const name = String(formData.get('name') ?? '').trim() || null

    const { error } = await supabase
      .from('profiles')
      .update({ name })
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/profile')
    revalidatePath('/dashboard')
    return ok('Saved')
  } catch (e) {
    return fail(e)
  }
}

/**
 * Change the account email. Supabase sends a confirmation link to the new
 * address (and, with secure email change on, the old one too); the change only
 * takes effect once confirmed via /auth/confirm.
 */
export async function updateEmail(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const email = String(formData.get('email') ?? '').trim().toLowerCase()
    if (!email || !email.includes('@')) throw new Error('Enter a valid email')
    if (email === user.email) throw new Error('That is already your email')

    const h = await headers()
    const origin = h.get('origin') ?? `https://${h.get('host')}`
    const { error } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: `${origin}/auth/confirm?next=/dashboard/profile/account` },
    )
    if (error) throw new Error(error.message)

    return ok(`Confirmation sent to ${email}. Check your inbox to finish.`)
  } catch (e) {
    return fail(e)
  }
}

export async function updateTargets(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const updates = {
      daily_calorie_target:       parseInt_(formData.get('daily_calorie_target'),       2290),
      daily_protein_target:       parseInt_(formData.get('daily_protein_target'),       120),
      daily_carbs_target:         parseInt_(formData.get('daily_carbs_target'),         245),
      daily_fat_target:           parseInt_(formData.get('daily_fat_target'),           70),
      daily_fiber_target:         parseInt_(formData.get('daily_fiber_target'),         30),
      daily_water_glasses_target: parseInt_(formData.get('daily_water_glasses_target'), 16),
      daily_iron_target_mg:       parseFloat_(formData.get('daily_iron_target_mg'),     8),
      daily_calcium_target_mg:    parseFloat_(formData.get('daily_calcium_target_mg'),  1000),
      daily_b12_target_mcg:       parseFloat_(formData.get('daily_b12_target_mcg'),     2.4),
      daily_zinc_target_mg:       parseFloat_(formData.get('daily_zinc_target_mg'),     11),
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/profile')
    revalidatePath('/dashboard')
    return ok('Targets saved')
  } catch (e) {
    return fail(e)
  }
}

export async function updateBody(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const updates = {
      height_cm:          parseOptionalNum(formData.get('height_cm')),
      weight_kg_starting: parseOptionalNum(formData.get('weight_kg_starting')),
      goal_weight_kg:     parseOptionalNum(formData.get('goal_weight_kg')),
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/profile')
    revalidatePath('/dashboard')
    return ok('Saved')
  } catch (e) {
    return fail(e)
  }
}

export async function recalculateGoals(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const age           = parseInt(String(formData.get('age') ?? ''), 10)
    const sex           = formData.get('sex') as Sex
    const weightKg      = parseFloat(String(formData.get('weightKg') ?? ''))
    const heightCm      = parseFloat(String(formData.get('heightCm') ?? ''))
    const fitnessGoal   = formData.get('fitnessGoal') as FitnessGoal
    const activityLevel = formData.get('activityLevel') as ActivityLevel

    if (!age || !sex || !weightKg || !heightCm || !fitnessGoal || !activityLevel) {
      throw new Error('Please fill in all fields')
    }

    const result = calculate({ weightKg, heightCm, age, sex, activityLevel, fitnessGoal })

    // Fetch existing starting weight — only set if not already recorded
    const { data: existing } = await supabase
      .from('profiles')
      .select('weight_kg_starting')
      .eq('id', user.id)
      .single()

    const { error } = await supabase
      .from('profiles')
      .update({
        age,
        sex,
        height_cm:                  heightCm,
        weight_kg_starting:         existing?.weight_kg_starting ?? weightKg,
        activity_level:             activityLevel,
        fitness_goal:               fitnessGoal,
        daily_calorie_target:       result.calories,
        daily_protein_target:       result.proteinG,
        daily_carbs_target:         result.carbsG,
        daily_fat_target:           result.fatG,
        daily_water_glasses_target: result.waterGlasses,
      })
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/profile')
    revalidatePath('/dashboard')
    return ok('Goals recalculated ✓')
  } catch (e) {
    return fail(e)
  }
}

export async function clearAllData(): Promise<{ ok: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const tables = [
      'water_logs',
      'meals',
      'workouts',
      'sleep_logs',
      'weight_logs',
      'measurements',
      'energy_logs',
      'meditation_logs',
    ] as const

    await Promise.all(
      tables.map(table =>
        supabase.from(table).delete().eq('user_id', user.id),
      ),
    )

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/meals')
    revalidatePath('/dashboard/workout')
    revalidatePath('/dashboard/sleep')
    revalidatePath('/dashboard/weight')
    revalidatePath('/dashboard/measurements')
    revalidatePath('/dashboard/water')
    revalidatePath('/dashboard/energy')
    revalidatePath('/dashboard/meditation')
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Something went wrong' }
  }
}
