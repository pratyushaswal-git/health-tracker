'use client'

import { useActionState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { addWorkout } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'
import { tap } from '@/lib/haptics'
import { Field, TextInput, TextArea, Select, SubmitButton } from '@/app/_components/ui'
import type { WorkoutRow } from './workout-today'

const WORKOUT_TYPES = [
  'strength', 'yoga', 'cardio', 'hiit', 'walk-run', 'mobility', 'striking', 'rest',
] as const

export function WorkoutForm({
  onOptimisticAdd,
}: {
  onOptimisticAdd?: (row: WorkoutRow) => void
}) {
  const formRef = useRef<HTMLFormElement>(null)

  // Reset the form *before* awaiting the server — FormData was already
  // captured so this is safe and clears the inputs instantly.
  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const type = String(formData.get('type') ?? '')
      const durationRaw = String(formData.get('duration_mins') ?? '')
      const duration_mins = durationRaw ? Number(durationRaw) : null
      const notes = String(formData.get('notes') ?? '').trim() || null
      // Optimistically insert into today's list so the row appears instantly.
      onOptimisticAdd?.({
        id: `optimistic-${crypto.randomUUID()}`,
        type,
        duration_mins,
        notes,
        created_at: new Date().toISOString(),
        optimistic: true,
      })
      formRef.current?.reset()
      return runWithOfflineFallback(
        addWorkout,
        prev,
        formData,
        {
          table: 'workouts',
          op: 'insert',
          payload: { date: todayIST(), type, duration_mins, notes },
          description: `Workout · ${type}`,
        },
        `Logged ${type} (offline)`,
      )
    },
    initialFormState,
  )

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-surface border border-border rounded-xl p-4 space-y-3"
    >
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">Log a workout</h2>

      <Field label="Type">
        <Select name="type" required defaultValue="strength" className="capitalize">
          {WORKOUT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
      </Field>

      <Field label="Duration (mins, optional)">
        <TextInput
          type="number"
          name="duration_mins"
          mono
          min="0"
          inputMode="numeric"
          placeholder="e.g. 45"
        />
      </Field>

      <Field label="Notes (optional)">
        <TextArea name="notes" rows={2} placeholder="What did you do?" />
      </Field>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <SubmitButton
        isPending={isPending}
        onClick={() => tap()}
        size="md"
        icon={<Plus size={16} />}
        label="Log workout"
      />
    </form>
  )
}
