'use client'

import { useActionState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { logMeditation } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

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
      <Field label="Minutes">
        <TextInput
          type="number"
          name="minutes"
          mono
          required
          min="1"
          max="600"
          inputMode="numeric"
          placeholder="e.g. 15"
        />
      </Field>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <SubmitButton
        isPending={isPending}
        variant="ghost"
        size="md"
        icon={<Plus size={16} />}
        label="Log session"
      />
    </form>
  )
}
