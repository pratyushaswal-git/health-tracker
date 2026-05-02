'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

const QUALITIES = ['deep', 'good', 'okay', 'broken'] as const
type Quality = typeof QUALITIES[number]

function isQuality(v: string): v is Quality {
  return (QUALITIES as readonly string[]).includes(v)
}

export async function logSleep(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const hours = Number(formData.get('hours') ?? 0)
    const qualityRaw = String(formData.get('quality') ?? '')
    const quality = isQuality(qualityRaw) ? qualityRaw : null

    if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
      throw new Error('Hours must be 0–24')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('sleep_logs')
      .upsert(
        { user_id: user.id, date: todayIST(), hours, quality },
        { onConflict: 'user_id,date' },
      )

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/sleep')
    revalidatePath('/dashboard')
    return ok('Sleep logged')
  } catch (e) {
    return fail(e)
  }
}
