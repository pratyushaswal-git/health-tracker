'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

const LEVELS = ['high', 'medium', 'low'] as const
type Level = typeof LEVELS[number]

function isLevel(v: string): v is Level {
  return (LEVELS as readonly string[]).includes(v)
}

export async function logEnergy(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const level = String(formData.get('level') ?? '')
    if (!isLevel(level)) throw new Error('Invalid level')

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('energy_logs')
      .upsert(
        { user_id: user.id, date: todayIST(), level },
        { onConflict: 'user_id,date' },
      )

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/energy')
    revalidatePath('/dashboard')
    return ok(`Energy: ${level}`)
  } catch (e) {
    return fail(e)
  }
}
