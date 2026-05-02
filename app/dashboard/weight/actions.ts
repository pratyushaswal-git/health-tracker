'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

export async function logWeight(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const weight_kg = Number(formData.get('weight_kg') ?? 0)
    const date = String(formData.get('date') ?? '') || todayIST()

    if (!Number.isFinite(weight_kg) || weight_kg <= 0 || weight_kg > 500) {
      throw new Error('Weight must be 0–500 kg')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('weight_logs')
      .upsert(
        { user_id: user.id, date, weight_kg },
        { onConflict: 'user_id,date' },
      )

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/weight')
    revalidatePath('/dashboard')
    return ok(`Saved ${date}`)
  } catch (e) {
    return fail(e)
  }
}

export async function deleteWeight(date: string): Promise<{ ok: boolean; error?: string }> {
  if (!date) return { ok: false, error: 'Missing date' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('weight_logs')
    .delete()
    .eq('user_id', user.id)
    .eq('date', date)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/dashboard/weight')
  revalidatePath('/dashboard')
  return { ok: true }
}
