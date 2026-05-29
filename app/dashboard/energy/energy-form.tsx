'use client'

import { useActionState, useOptimistic } from 'react'
import { Zap, Battery, BatteryLow } from 'lucide-react'
import { logEnergy } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { runWithOfflineFallback } from '@/lib/offline/actions'
import { todayIST } from '@/lib/date'
import { tap } from '@/lib/haptics'

const LEVELS = [
  { value: 'high',   label: 'High',   icon: Zap },
  { value: 'medium', label: 'Medium', icon: Battery },
  { value: 'low',    label: 'Low',    icon: BatteryLow },
] as const

export function EnergyForm({ current }: { current: string | null }) {
  // Optimistic state — the selected button highlights instantly on tap.
  // Server reconciles via revalidatePath; this resets to `current` automatically.
  const [optimisticCurrent, setOptimisticCurrent] = useOptimistic(current)

  const [state, formAction, isPending] = useActionState(
    async (prev: typeof initialFormState, formData: FormData) => {
      const level = String(formData.get('level') ?? '')
      if (level) setOptimisticCurrent(level)
      return runWithOfflineFallback(
        logEnergy,
        prev,
        formData,
        {
          table: 'energy_logs',
          op: 'upsert',
          conflict: 'user_id,date',
          payload: { date: todayIST(), level },
          description: `Energy · ${level}`,
        },
        `Energy: ${level} (offline)`,
      )
    },
    initialFormState,
  )

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        How's your energy today?
      </h2>

      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map(({ value, label, icon: Icon }) => {
          const isSelected = optimisticCurrent === value
          return (
            <button
              key={value}
              type="submit"
              name="level"
              value={value}
              disabled={isPending}
              onClick={() => tap()}
              className={`flex flex-col items-center gap-2 py-4 rounded-md border transition-colors active:scale-95 disabled:opacity-60 ${
                isSelected
                  ? 'bg-accent text-bg border-accent font-semibold'
                  : 'bg-bg border-border hover:border-accent'
              }`}
            >
              <Icon size={22} />
              <span className="text-sm">{label}</span>
            </button>
          )
        })}
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
    </form>
  )
}
