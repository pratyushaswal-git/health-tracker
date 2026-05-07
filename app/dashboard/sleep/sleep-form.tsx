'use client'

import { useActionState } from 'react'
import { Moon } from 'lucide-react'
import { logSleep } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

const QUALITIES = ['deep', 'good', 'okay', 'broken'] as const

export function SleepForm({
  defaults,
}: {
  defaults: { hours: number | null; quality: string | null }
}) {
  const [state, formAction, isPending] = useActionState(logSleep, initialFormState)
  const isUpdate = defaults.hours != null

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        {isUpdate ? 'Update sleep' : 'Log sleep'}
      </h2>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Hours</label>
        <input
          type="number"
          name="hours"
          defaultValue={defaults.hours ?? ''}
          min="0"
          max="24"
          step="0.5"
          required
          inputMode="decimal"
          placeholder="e.g. 7.5"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Quality</label>
        <div className="grid grid-cols-4 gap-2">
          {QUALITIES.map((q) => (
            <label
              key={q}
              className="cursor-pointer bg-bg border border-border rounded-md py-2.5 text-center text-sm capitalize hover:border-accent has-[:checked]:bg-accent has-[:checked]:text-bg has-[:checked]:border-accent has-[:checked]:font-semibold transition-colors"
            >
              <input
                type="radio"
                name="quality"
                value={q}
                defaultChecked={defaults.quality === q}
                className="sr-only"
              />
              {q}
            </label>
          ))}
        </div>
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Moon size={16} />}
        {isPending ? 'Saving…' : isUpdate ? 'Update' : 'Log sleep'}
      </button>
    </form>
  )
}
