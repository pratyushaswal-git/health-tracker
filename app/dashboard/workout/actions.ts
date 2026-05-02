'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { ok, fail, type FormState } from '../_components/form-state'

const WORKOUT_TYPES = [
  'strength', 'yoga', 'cardio', 'hiit', 'walk-run', 'mobility', 'striking', 'rest',
] as const
type WorkoutType = typeof WORKOUT_TYPES[number]

function isWorkoutType(v: string): v is WorkoutType {
  return (WORKOUT_TYPES as readonly string[]).includes(v)
}

export async function addWorkout(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const type = String(formData.get('type') ?? '')
    const durationRaw = String(formData.get('duration_mins') ?? '')
    const notes = String(formData.get('notes') ?? '').trim() || null

    if (!isWorkoutType(type)) throw new Error('Invalid workout type')

    const duration = durationRaw ? Number(durationRaw) : null
    if (duration !== null && (!Number.isFinite(duration) || duration < 0)) {
      throw new Error('Duration must be ≥ 0')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase.from('workouts').insert({
      user_id: user.id,
      date: todayIST(),
      type,
      duration_mins: duration,
      notes,
    })
    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/workout')
    revalidatePath('/dashboard')
    return ok(`Logged ${type}`)
  } catch (e) {
    return fail(e)
  }
}

export async function deleteWorkout(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!id) return { ok: false, error: 'Missing id' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/dashboard/workout')
  revalidatePath('/dashboard')
  return { ok: true }
}
