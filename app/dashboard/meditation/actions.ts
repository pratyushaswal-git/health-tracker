'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

type Source = 'manual' | 'timer'

async function insertMeditation(minutes: number, source: Source) {
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 600) {
    throw new Error('Minutes must be 1–600')
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.from('meditation_logs').insert({
    user_id: user.id,
    date: todayIST(),
    minutes: Math.round(minutes),
    source,
  })
  if (error) throw new Error(error.message)
}

/** Form-action wrapper for the manual log form (useActionState). */
export async function logMeditation(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const minutes = Number(formData.get('minutes') ?? 0)
    await insertMeditation(minutes, 'manual')
    revalidatePath('/dashboard/meditation')
    revalidatePath('/dashboard')
    return ok(`Logged ${Math.round(minutes)} min`)
  } catch (e) {
    return fail(e)
  }
}

/** Plain server action called from the timer when it completes. */
export async function logTimerSession(minutes: number) {
  await insertMeditation(minutes, 'timer')
  revalidatePath('/dashboard/meditation')
  revalidatePath('/dashboard')
}

export async function deleteMeditation(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!id) return { ok: false, error: 'Missing id' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('meditation_logs')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/dashboard/meditation')
  revalidatePath('/dashboard')
  return { ok: true }
}
