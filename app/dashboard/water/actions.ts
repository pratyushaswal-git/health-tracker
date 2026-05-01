'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'

export async function setGlasses(count: number) {
  const clamped = Math.max(0, Math.min(40, Math.floor(count)))

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('water_logs')
    .upsert(
      { user_id: user.id, date: todayIST(), glasses_count: clamped },
      { onConflict: 'user_id,date' },
    )

  if (error) throw new Error(error.message)

  revalidatePath('/dashboard/water')
  revalidatePath('/dashboard')
}
