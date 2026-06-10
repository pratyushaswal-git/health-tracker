'use client'

import { useActionState, useOptimistic } from 'react'
import { Moon } from 'lucide-react'
import { logSleep } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'
import { tap } from '@/lib/haptics'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

const QUALITIES = ['deep', 'good', 'okay', 'broken'] as const

type SleepDefaults = { hours: number | null; quality: string | null }

export function SleepForm({
  defaults,
}: {
  defaults: SleepDefaults
}) {
  // Optimistic — the heading + quality selection reflect submitted values
  // instantly while the server reconciles in the background.
  const [optimisticDefaults, setOptimisticDefaults] = useOptimistic<SleepDefaults>(defaults)

  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const hours = Number(formData.get('hours') ?? 0)
      const quality = String(formData.get('quality') ?? '') || null
      setOptimisticDefaults({ hours: Number.isFinite(hours) ? hours : null, quality })
      return runWithOfflineFallback(
        logSleep,
        prev,
        formData,
        {
          table: 'sleep_logs',
          op: 'upsert',
          conflict: 'user_id,date',
          payload: { date: todayIST(), hours, quality },
          description: `Sleep · ${hours}h`,
        },
        'Sleep saved offline',
      )
    },
    initialFormState,
  )

  const isUpdate = optimisticDefaults.hours != null

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        {isUpdate ? 'Update sleep' : 'Log sleep'}
      </h2>

      <Field label="Hours">
        <TextInput
          type="number"
          name="hours"
          mono
          key={`hours-${optimisticDefaults.hours ?? ''}`}
          defaultValue={optimisticDefaults.hours ?? ''}
          min="0"
          max="24"
          step="0.5"
          required
          inputMode="decimal"
          placeholder="e.g. 7.5"
        />
      </Field>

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
                key={`q-${q}-${optimisticDefaults.quality ?? ''}`}
                defaultChecked={optimisticDefaults.quality === q}
                className="sr-only"
              />
              {q}
            </label>
          ))}
        </div>
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <SubmitButton
        isPending={isPending}
        onClick={() => tap()}
        size="md"
        icon={<Moon size={16} />}
        label={isUpdate ? 'Update' : 'Log sleep'}
      />
    </form>
  )
}
