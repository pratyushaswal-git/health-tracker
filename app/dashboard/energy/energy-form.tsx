'use client'

import { useActionState } from 'react'
import { Zap, Battery, BatteryLow } from 'lucide-react'
import { logEnergy } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

const LEVELS = [
  { value: 'high',   label: 'High',   icon: Zap },
  { value: 'medium', label: 'Medium', icon: Battery },
  { value: 'low',    label: 'Low',    icon: BatteryLow },
] as const

export function EnergyForm({ current }: { current: string | null }) {
  const [state, formAction, isPending] = useActionState(logEnergy, initialFormState)

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">
        How's your energy today?
      </h2>

      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map(({ value, label, icon: Icon }) => {
          const isSelected = current === value
          return (
            <button
              key={value}
              type="submit"
              name="level"
              value={value}
              disabled={isPending}
              className={`flex flex-col items-center gap-2 py-4 rounded-md border transition-colors disabled:opacity-60 ${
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
