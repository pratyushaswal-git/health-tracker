'use client'

import { useActionState } from 'react'
import { Ruler } from 'lucide-react'
import { logMeasurements } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

const FIELDS = [
  { name: 'waist_cm', label: 'Waist' },
  { name: 'chest_cm', label: 'Chest' },
  { name: 'arms_cm',  label: 'Arms' },
] as const

export function MeasurementsForm({
  date,
  isToday,
  defaults,
}: {
  date: string
  isToday: boolean
  defaults: { waist_cm: number | null; chest_cm: number | null; arms_cm: number | null }
}) {
  const [state, formAction, isPending] = useActionState(logMeasurements, initialFormState)
  const hasAny = defaults.waist_cm != null || defaults.chest_cm != null || defaults.arms_cm != null

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        {hasAny ? `Update ${isToday ? 'today' : date}` : `Log ${isToday ? 'today' : date}`}
      </h2>
      <input type="hidden" name="date" value={date} />

      <div className="grid grid-cols-3 gap-3">
        {FIELDS.map((f) => (
          <div key={f.name}>
            <label className="block text-xs text-fg-muted mb-1.5">{f.label}</label>
            <input
              type="number"
              name={f.name}
              defaultValue={defaults[f.name] ?? ''}
              step="0.1"
              min="0"
              max="500"
              inputMode="decimal"
              placeholder="—"
              className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
            />
          </div>
        ))}
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        <Ruler size={16} />
        {isPending ? 'Saving…' : hasAny ? 'Update' : 'Save'}
      </button>
    </form>
  )
}
