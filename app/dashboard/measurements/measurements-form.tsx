'use client'

import { useActionState, useEffect, useOptimistic, useState } from 'react'
import { Ruler, Trash2 } from 'lucide-react'
import { logMeasurements, deleteMeasurements } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { DeleteConfirm } from '../_components/delete-confirm'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'

export type MeasurementEntry = {
  date: string
  waist_cm: number | null
  chest_cm: number | null
  arms_cm: number | null
}

export function MeasurementsForm({
  history,
  today,
}: {
  history: MeasurementEntry[]
  today: string
}) {
  // Optimistic history — submitted entry slots into the list immediately,
  // so heading flips from "Log" → "Update" with no server wait.
  const [optimisticHistory, addOptimisticEntry] = useOptimistic(
    history,
    (state: MeasurementEntry[], entry: MeasurementEntry) => {
      const without = state.filter((h) => h.date !== entry.date)
      return [entry, ...without].sort((a, b) => (a.date < b.date ? 1 : -1))
    },
  )

  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const d = String(formData.get('date') ?? today) || todayIST()
      const w = formData.get('waist_cm')
      const c = formData.get('chest_cm')
      const a = formData.get('arms_cm')
      const payload = {
        date: d,
        waist_cm: w ? Number(w) : null,
        chest_cm: c ? Number(c) : null,
        arms_cm:  a ? Number(a) : null,
      }
      addOptimisticEntry(payload)
      return runWithOfflineFallback(
        logMeasurements,
        prev,
        formData,
        {
          table: 'measurements',
          op: 'upsert',
          conflict: 'user_id,date',
          payload,
          description: `Measurements · ${d}`,
        },
        `Saved ${d} offline`,
      )
    },
    initialFormState,
  )

  // Form state — controlled inputs so we can repopulate when the date changes.
  const [date, setDate] = useState(today)
  const [waist, setWaist] = useState('')
  const [chest, setChest] = useState('')
  const [arms, setArms] = useState('')

  const existing = optimisticHistory.find((h) => h.date === date) ?? null

  // When the picked date changes, sync the inputs to that date's existing values
  // (or clear them if no entry exists for that date).
  useEffect(() => {
    setWaist(existing?.waist_cm != null ? String(existing.waist_cm) : '')
    setChest(existing?.chest_cm != null ? String(existing.chest_cm) : '')
    setArms(existing?.arms_cm  != null ? String(existing.arms_cm)  : '')
  }, [date, existing])

  // After a successful save, re-sync from the now-updated `existing` value.
  useEffect(() => {
    if (!state.ok) return
    setWaist(existing?.waist_cm != null ? String(existing.waist_cm) : '')
    setChest(existing?.chest_cm != null ? String(existing.chest_cm) : '')
    setArms(existing?.arms_cm  != null ? String(existing.arms_cm)  : '')
  }, [state.key]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete() {
    const res = await deleteMeasurements(date)
    // On success, jump back to today so the form resets cleanly. The dialog
    // closes itself when the result is ok.
    if (res.ok) setDate(today)
    return res
  }

  const isToday = date === today
  const heading = existing
    ? `Update ${isToday ? 'today' : date}`
    : `Log ${isToday ? 'today' : date}`

  return (
    <>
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

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-fg-muted mb-1.5">Waist</label>
            <input
              type="number"
              name="waist_cm"
              value={waist}
              onChange={(e) => setWaist(e.target.value)}
              step="0.1"
              min="0"
              max="500"
              inputMode="decimal"
              placeholder="—"
              className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-fg-muted mb-1.5">Chest</label>
            <input
              type="number"
              name="chest_cm"
              value={chest}
              onChange={(e) => setChest(e.target.value)}
              step="0.1"
              min="0"
              max="500"
              inputMode="decimal"
              placeholder="—"
              className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-fg-muted mb-1.5">Arms</label>
            <input
              type="number"
              name="arms_cm"
              value={arms}
              onChange={(e) => setArms(e.target.value)}
              step="0.1"
              min="0"
              max="500"
              inputMode="decimal"
              placeholder="—"
              className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
            />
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
            : <Ruler size={16} />}
          {isPending ? 'Saving…' : existing ? 'Update' : 'Save'}
        </button>
      </form>

      {existing && (
        <DeleteConfirm
          title="Delete measurements?"
          description={`This will remove the measurements for ${date}. This can't be undone.`}
          onConfirm={handleDelete}
          iconOnly={false}
          triggerLabel={
            <>
              <Trash2 size={16} />
              <span>Delete entry for {date}</span>
            </>
          }
          triggerClassName="w-full bg-bg border border-red-500/40 text-red-400 hover:bg-red-500/10 hover:border-red-500 rounded-md py-2.5 font-medium transition-colors flex items-center justify-center gap-1.5"
        />
      )}
    </>
  )
}
