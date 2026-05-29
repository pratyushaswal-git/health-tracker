'use client'

import { useActionState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { addWorkout } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'
import { tap } from '@/lib/haptics'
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

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Type</label>
        <select
          name="type"
          required
          defaultValue="strength"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent capitalize"
        >
          {WORKOUT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Duration (mins, optional)</label>
        <input
          type="number"
          name="duration_mins"
          min="0"
          inputMode="numeric"
          placeholder="e.g. 45"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Notes (optional)</label>
        <textarea
          name="notes"
          rows={2}
          placeholder="What did you do?"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent resize-none"
        />
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        onClick={() => tap()}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Plus size={16} />}
        {isPending ? 'Saving…' : 'Log workout'}
      </button>
    </form>
  )
}
