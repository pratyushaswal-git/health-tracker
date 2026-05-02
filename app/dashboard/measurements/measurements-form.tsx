'use client'

import { useActionState, useEffect, useState, useTransition } from 'react'
import { Ruler, Trash2 } from 'lucide-react'
import { logMeasurements, deleteMeasurements } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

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
  const [state, formAction, isPending] = useActionState(logMeasurements, initialFormState)
  const [isDeleting, startDelete] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Form state — controlled inputs so we can repopulate when the date changes.
  const [date, setDate] = useState(today)
  const [waist, setWaist] = useState('')
  const [chest, setChest] = useState('')
  const [arms, setArms] = useState('')

  const existing = history.find((h) => h.date === date) ?? null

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

  async function onDelete() {
    if (!existing) return
    if (!window.confirm(`Delete measurements for ${date}? This can't be undone.`)) return
    setDeleteError(null)
    startDelete(async () => {
      const res = await deleteMeasurements(date)
      if (!res.ok) {
        setDeleteError(res.error ?? 'Delete failed')
      } else {
        // Jump back to today so the form resets cleanly.
        setDate(today)
      }
    })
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
          <Ruler size={16} />
          {isPending ? 'Saving…' : existing ? 'Update' : 'Save'}
        </button>
      </form>

      {existing && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="w-full bg-bg border border-red-500/40 text-red-400 hover:bg-red-500/10 hover:border-red-500 rounded-md py-2.5 font-medium transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Trash2 size={16} />
            {isDeleting ? 'Deleting…' : `Delete entry for ${date}`}
          </button>
          {deleteError && (
            <p className="text-xs text-red-400 text-center">{deleteError}</p>
          )}
        </div>
      )}
    </>
  )
}
