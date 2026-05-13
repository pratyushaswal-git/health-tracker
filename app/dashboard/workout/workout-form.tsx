'use client'

import { useActionState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { addWorkout } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

const WORKOUT_TYPES = [
  'strength', 'yoga', 'cardio', 'hiit', 'walk-run', 'mobility', 'striking', 'rest',
] as const

export function WorkoutForm() {
  const formRef = useRef<HTMLFormElement>(null)

  // Reset the form *before* awaiting the server — FormData was already
  // captured so this is safe and clears the inputs instantly.
  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      formRef.current?.reset()
      return await addWorkout(prev, formData)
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
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Plus size={16} />}
        {isPending ? 'Saving…' : 'Log workout'}
      </button>
    </form>
  )
}
