'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

function parseOptional(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? '').trim()
  if (!s) return null
  const n = Number(s)
  if (!Number.isFinite(n) || n <= 0 || n > 500) {
    throw new Error('Measurements must be 0–500 cm')
  }
  return n
}

export async function logMeasurements(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const date = String(formData.get('date') ?? '') || todayIST()
    const waist_cm = parseOptional(formData.get('waist_cm'))
    const chest_cm = parseOptional(formData.get('chest_cm'))
    const arms_cm = parseOptional(formData.get('arms_cm'))

    if (waist_cm == null && chest_cm == null && arms_cm == null) {
      throw new Error('Enter at least one measurement')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('measurements')
      .upsert(
        { user_id: user.id, date, waist_cm, chest_cm, arms_cm },
        { onConflict: 'user_id,date' },
      )

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/measurements')
    revalidatePath('/dashboard')
    return ok(`Saved ${date}`)
  } catch (e) {
    return fail(e)
  }
}
