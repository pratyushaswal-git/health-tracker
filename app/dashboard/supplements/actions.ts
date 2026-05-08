'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type SupplementDef = {
  id: string
  name: string
  dosage: string | null
  notes: string | null
}

async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return { supabase, userId: user.id }
}

export async function getSupplements(): Promise<SupplementDef[]> {
  const { supabase, userId } = await getUser()
  const { data } = await supabase
    .from('supplement_definitions')
    .select('id, name, dosage, notes')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true })
  return data ?? []
}

export async function getSupplementLogs(date: string): Promise<string[]> {
  const { supabase, userId } = await getUser()
  const { data } = await supabase
    .from('supplement_logs')
    .select('supplement_id')
    .eq('user_id', userId)
    .eq('date', date)
  return (data ?? []).map((r) => r.supplement_id)
}

export async function toggleSupplement(
  supplementId: string,
  date: string,
  taken: boolean,
) {
  const { supabase, userId } = await getUser()
  if (taken) {
    await supabase
      .from('supplement_logs')
      .insert({ user_id: userId, supplement_id: supplementId, date })
  } else {
    await supabase
      .from('supplement_logs')
      .delete()
      .eq('user_id', userId)
      .eq('supplement_id', supplementId)
      .eq('date', date)
  }
  revalidatePath('/dashboard/supplements')
  revalidatePath('/dashboard')
}

export async function addSupplement(name: string, dosage: string, notes: string) {
  const { supabase, userId } = await getUser()
  await supabase
    .from('supplement_definitions')
    .insert({
      user_id: userId,
      name: name.trim(),
      dosage: dosage.trim() || null,
      notes: notes.trim() || null,
    })
  revalidatePath('/dashboard/supplements')
  revalidatePath('/dashboard')
}

export async function archiveSupplement(id: string) {
  const { supabase, userId } = await getUser()
  await supabase
    .from('supplement_definitions')
    .update({ is_active: false })
    .eq('id', id)
    .eq('user_id', userId)
  revalidatePath('/dashboard/supplements')
  revalidatePath('/dashboard')
}
