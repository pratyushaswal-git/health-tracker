'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { ok, fail, type FormState } from '../_components/form-state'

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

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const updates = {
      name: String(formData.get('name') ?? '').trim() || null,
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
      height_cm:                  parseOptionalNum(formData.get('height_cm')),
      weight_kg_starting:         parseOptionalNum(formData.get('weight_kg_starting')),
      goal_weight_kg:             parseOptionalNum(formData.get('goal_weight_kg')),
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/profile')
    revalidatePath('/dashboard')
    return ok('Profile updated')
  } catch (e) {
    return fail(e)
  }
}
