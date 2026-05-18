'use client'

import { useActionState, useEffect, useOptimistic, useState } from 'react'
import { Scale } from 'lucide-react'
import { logWeight } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'

export type WeightEntry = { date: string; weight_kg: number }

export function WeightForm({
  history,
  today,
}: {
  history: WeightEntry[]
  today: string
}) {
  // Optimistic history — when the user submits, we insert/replace the entry
  // for the picked date immediately so the heading and history flip from
  // "Log today" to "Update today" without waiting for the server.
  const [optimisticHistory, addOptimisticEntry] = useOptimistic(
    history,
    (state: WeightEntry[], entry: WeightEntry) => {
      const without = state.filter((h) => h.date !== entry.date)
      return [entry, ...without].sort((a, b) => (a.date < b.date ? 1 : -1))
    },
  )

  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const d = String(formData.get('date') ?? today) || todayIST()
      const w = Number(formData.get('weight_kg') ?? 0)
      if (d && Number.isFinite(w) && w > 0) {
        addOptimisticEntry({ date: d, weight_kg: w })
      }
      return runWithOfflineFallback(
        logWeight,
        prev,
        formData,
        {
          table: 'weight_logs',
          op: 'upsert',
          conflict: 'user_id,date',
          payload: { date: d, weight_kg: w },
          description: `Weight · ${w} kg`,
        },
        `Saved ${d} offline`,
      )
    },
    initialFormState,
  )

  const [date, setDate] = useState(today)
  const [weight, setWeight] = useState('')

  const existing = optimisticHistory.find((h) => h.date === date) ?? null

  // When the picked date changes, sync weight input to that date's saved value
  // (or clear it if no entry exists).
  useEffect(() => {
    setWeight(existing?.weight_kg != null ? String(existing.weight_kg) : '')
  }, [date, existing])

  // After a successful save, re-sync from the now-updated `existing`.
  useEffect(() => {
    if (!state.ok) return
    setWeight(existing?.weight_kg != null ? String(existing.weight_kg) : '')
  }, [state.key]) // eslint-disable-line react-hooks/exhaustive-deps

  const isToday = date === today
  const heading = existing
    ? `Update ${isToday ? 'today' : date}`
    : `Log ${isToday ? 'today' : date}`

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">{heading}</h2>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Date</label>
        <input
          type="date"
          name="date"
          value={date}
          max={today}
          onChange={(e) => setDate(e.target.value || today)}
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Weight (kg)</label>
        <input
          type="number"
          name="weight_kg"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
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
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Scale size={16} />}
        {isPending ? 'Saving…' : existing ? 'Update' : 'Log weight'}
      </button>
    </form>
  )
}
