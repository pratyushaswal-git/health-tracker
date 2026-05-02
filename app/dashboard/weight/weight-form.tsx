'use client'

import { useActionState } from 'react'
import { Scale } from 'lucide-react'
import { logWeight } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

export function WeightForm({
  date,
  defaultValue,
  isToday,
}: {
  date: string
  defaultValue: number | null
  isToday: boolean
}) {
  const [state, formAction, isPending] = useActionState(logWeight, initialFormState)
  const isUpdate = defaultValue != null

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        {isUpdate ? `Update ${isToday ? 'today' : date}` : `Log ${isToday ? 'today' : date}`}
      </h2>
      <input type="hidden" name="date" value={date} />
      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Weight (kg)</label>
        <input
          type="number"
          name="weight_kg"
          defaultValue={defaultValue ?? ''}
          step="0.1"
          min="0"
          max="500"
          required
          inputMode="decimal"
          placeholder="e.g. 95.0"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
        />
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        <Scale size={16} />
        {isPending ? 'Saving…' : isUpdate ? 'Update' : 'Log weight'}
      </button>
    </form>
  )
}
