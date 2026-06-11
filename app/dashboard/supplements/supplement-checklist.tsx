'use client'

import { useState, useTransition } from 'react'
import { Check, X, Plus, Loader2, Pill } from 'lucide-react'
import {
  toggleSupplement,
  addSupplement,
  archiveSupplement,
  type SupplementDef,
} from './actions'
import { EmptyState } from '../_components/empty-state'
import { enqueueWrite, isOnline } from '@/lib/offline/queue'
import { tap } from '@/lib/haptics'

type Props = {
  supplements: SupplementDef[]
  takenIds: string[]
  today: string
}

export function SupplementChecklist({ supplements: initial, takenIds: initialTaken, today }: Props) {
  const [supplements, setSupplements] = useState(initial)
  const [taken, setTaken] = useState<Set<string>>(new Set(initialTaken))
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [pending, startTransition] = useTransition()

  function handleToggle(id: string) {
    tap() // tactile feedback on every supplement toggle
    const nowTaken = !taken.has(id)
    setTaken((prev) => {
      const next = new Set(prev)
      nowTaken ? next.add(id) : next.delete(id)
      return next
    })
    startTransition(async () => {
      // Offline support: only the "turn ON" path (an insert) can be queued.
      // Untoggling requires a delete, which the v1 queue doesn't support —
      // we'll attempt the server call and, if offline, the optimistic UI
      // still flips locally but won't sync until next online action.
      const queueIfApplicable = async () => {
        if (nowTaken) {
          await enqueueWrite({
            table: 'supplement_logs',
            op: 'upsert',
            conflict: 'user_id,supplement_id,date',
            payload: { supplement_id: id, date: today },
            description: 'Supplement taken',
          })
        }
      }
      if (!isOnline()) {
        await queueIfApplicable()
        return
      }
      try {
        await toggleSupplement(id, today, nowTaken)
      } catch {
        await queueIfApplicable()
      }
    })
  }

  function handleArchive(id: string) {
    setSupplements((prev) => prev.filter((s) => s.id !== id))
    setTaken((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    startTransition(async () => {
      await archiveSupplement(id)
    })
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const newSup: SupplementDef = {
      id: crypto.randomUUID(),
      name: name.trim(),
      dosage: dosage.trim() || null,
      notes: null,
    }
    setSupplements((prev) => [...prev, newSup])
    setName('')
    setDosage('')
    setShowAddForm(false)
    startTransition(async () => {
      await addSupplement(newSup.name, dosage, '')
    })
  }

  const totalCount = supplements.length
  const takenCount = supplements.filter((s) => taken.has(s.id)).length

  return (
    <div className="space-y-6">
      {/* Progress summary */}
      {totalCount > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-fg-muted uppercase tracking-widest">
            <span>Today</span>
            <span className="font-mono">{takenCount} / {totalCount} taken</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-surface">
            <div
              className={`h-full transition-all duration-300 ${
                takenCount === totalCount && totalCount > 0 ? 'bg-accent' : 'bg-fg-muted/40'
              }`}
              style={{ width: `${totalCount > 0 ? (takenCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Checklist */}
      {totalCount === 0 ? (
        <EmptyState
          icon={Pill}
          label="No supplements added yet."
          hint="Add your first one below."
          compact
        />
      ) : (
        <ul className="space-y-2">
          {supplements.map((s) => {
            const isTaken = taken.has(s.id)
            return (
              <li
                key={s.id}
                className={`flex items-center gap-3 rounded-xl border p-4 transition-colors ${
                  isTaken
                    ? 'bg-accent/5 border-accent/40'
                    : 'bg-surface border-border'
                }`}
              >
                {/* Tap-to-toggle checkbox */}
                <button
                  onClick={() => handleToggle(s.id)}
                  className={`flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors active:scale-90 ${
                    isTaken
                      ? 'bg-accent border-accent text-bg'
                      : 'border-border bg-bg'
                  }`}
                  aria-label={isTaken ? 'Mark as not taken' : 'Mark as taken'}
                >
                  {isTaken && <Check size={14} strokeWidth={3} />}
                </button>

                {/* Name + dosage */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium leading-tight truncate ${isTaken ? 'text-accent' : 'text-fg'}`}>
                    {s.name}
                  </p>
                  {s.dosage && (
                    <p className="text-xs text-fg-muted mt-0.5">{s.dosage}</p>
                  )}
                </div>

                {/* Archive button */}
                <button
                  onClick={() => handleArchive(s.id)}
                  className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-fg-muted hover:text-fg hover:bg-surface active:scale-90 transition-all"
                  aria-label={`Remove ${s.name}`}
                >
                  <X size={14} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* Add supplement */}
      {showAddForm ? (
        <form onSubmit={handleAdd} className="bg-surface border border-border rounded-xl p-4 space-y-3">
          <p className="text-xs uppercase tracking-widest text-fg-muted">New supplement</p>
          <input
            type="text"
            placeholder="Name (e.g. Vitamin D3)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Dosage (e.g. 1000 IU) — optional"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-accent"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 bg-accent text-bg text-sm font-semibold py-2.5 rounded-lg disabled:opacity-40 active:scale-95 transition-transform"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setName(''); setDosage('') }}
              className="px-4 py-2.5 rounded-lg border border-border text-sm text-fg-muted active:scale-95 transition-transform"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full flex items-center justify-center gap-2 border border-dashed border-border rounded-xl py-3.5 text-sm text-fg-muted hover:border-accent/40 hover:text-fg active:scale-95 transition-all"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          Add supplement
        </button>
      )}
    </div>
  )
}
