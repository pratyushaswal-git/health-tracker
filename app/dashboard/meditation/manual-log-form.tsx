'use client'

import { useActionState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { logMeditation } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'

export function ManualLogForm() {
  const formRef = useRef<HTMLFormElement>(null)

  // The action callback runs client-side; the FormData has already been
  // captured by the time it executes, so resetting the form before awaiting
  // the server call is safe and clears the input instantly.
  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const minutes = Math.round(Number(formData.get('minutes') ?? 0))
      formRef.current?.reset()
      return runWithOfflineFallback(
        logMeditation,
        prev,
        formData,
        {
          table: 'meditation_logs',
          op: 'insert',
          payload: { date: todayIST(), minutes, source: 'manual' },
          description: `Meditation · ${minutes} min`,
        },
        `Logged ${minutes} min (offline)`,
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
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">Manual log</h2>
      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Minutes</label>
        <input
          type="number"
          name="minutes"
          required
          min="1"
          max="600"
          inputMode="numeric"
          placeholder="e.g. 15"
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
        />
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-bg border border-border text-fg font-semibold rounded-md py-2.5 hover:border-accent transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-border/50 border-t-fg animate-spin" />
          : <Plus size={16} />}
        {isPending ? 'Saving…' : 'Log session'}
      </button>
    </form>
  )
}
