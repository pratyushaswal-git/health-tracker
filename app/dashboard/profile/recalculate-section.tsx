'use client'

import { useActionState, useState } from 'react'
import { ChevronDown, RefreshCw } from 'lucide-react'
import { recalculateGoals } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import type { Sex, ActivityLevel, FitnessGoal } from '@/lib/calculations'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

const GOALS: { value: FitnessGoal; label: string; sub: string }[] = [
  { value: 'lose_fast',   label: 'Lose fast',    sub: '−0.5 kg/week' },
  { value: 'lose_slow',   label: 'Lose slow',    sub: '−0.25 kg/week' },
  { value: 'maintain',    label: 'Maintain',     sub: 'Match TDEE' },
  { value: 'gain_muscle', label: 'Build muscle', sub: '+300 kcal surplus' },
]

const LEVELS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary',         label: 'Sedentary',          desc: 'Little or no exercise' },
  { value: 'lightly_active',    label: 'Lightly active',     desc: '1–3 days/week' },
  { value: 'moderately_active', label: 'Moderately active',  desc: '3–5 days/week' },
  { value: 'very_active',       label: 'Very active',        desc: '6–7 days/week' },
  { value: 'extra_active',      label: 'Extra active',       desc: 'Physical job + daily training' },
]

type Props = {
  currentAge: number | null
  currentSex: Sex | null
  currentWeight: number | null
  currentHeight: number | null
  currentGoal: FitnessGoal | null
  currentActivity: ActivityLevel | null
  /** When true, render the form always-open (no toggle header). */
  alwaysOpen?: boolean
}

export function RecalculateSection({
  currentAge,
  currentSex,
  currentWeight,
  currentHeight,
  currentGoal,
  currentActivity,
  alwaysOpen = false,
}: Props) {
  const [open, setOpen] = useState(alwaysOpen)
  const [state, formAction, isPending] = useActionState(recalculateGoals, initialFormState)

  return (
    <section className="bg-surface border border-border rounded-xl overflow-hidden">
      {/* Toggle header — hidden when alwaysOpen (we're on a dedicated page). */}
      {!alwaysOpen && (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-accent/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <RefreshCw size={16} className="text-accent" />
            <span className="text-sm font-semibold">Recalculate goals</span>
          </div>
          <ChevronDown
            size={16}
            className={`text-fg-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}

      {open && (
        <form action={formAction} className={`px-4 pb-4 space-y-4 ${alwaysOpen ? 'pt-4' : 'border-t border-border pt-4'}`}>
          <p className="text-xs text-fg-muted">
            Re-run the calculator to update your daily targets. Your profile stats and existing logs are not affected.
          </p>

          {/* Age + Sex */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Age" caps>
              <TextInput
                type="number"
                name="age"
                mono
                defaultValue={currentAge ?? ''}
                placeholder="e.g. 28"
                min="10" max="120"
                inputMode="numeric"
              />
            </Field>
            <Field label="Sex" caps>
              <div className="grid grid-cols-2 gap-1.5">
                {(['male', 'female'] as const).map(s => (
                  <label
                    key={s}
                    className="flex items-center justify-center rounded-md border border-border py-2.5 cursor-pointer text-xs font-medium capitalize transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent/10 has-[:checked]:text-fg text-fg-muted"
                  >
                    <input
                      type="radio"
                      name="sex"
                      value={s}
                      defaultChecked={currentSex === s}
                      className="sr-only"
                    />
                    {s}
                  </label>
                ))}
              </div>
            </Field>
          </div>

          {/* Weight + Height */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Weight (kg)" caps>
              <TextInput
                type="number"
                name="weightKg"
                mono
                defaultValue={currentWeight ?? ''}
                placeholder="e.g. 95"
                step="0.1" min="20" max="500"
                inputMode="decimal"
              />
            </Field>
            <Field label="Height (cm)" caps>
              <TextInput
                type="number"
                name="heightCm"
                mono
                defaultValue={currentHeight ?? ''}
                placeholder="e.g. 174"
                step="0.1" min="50" max="300"
                inputMode="decimal"
              />
            </Field>
          </div>

          {/* Goal */}
          <Field label="Goal" caps>
            <div className="grid grid-cols-2 gap-2">
              {GOALS.map(g => (
                <label
                  key={g.value}
                  className="flex flex-col rounded-lg border border-border p-3 cursor-pointer transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent/10"
                >
                  <input
                    type="radio"
                    name="fitnessGoal"
                    value={g.value}
                    defaultChecked={currentGoal === g.value}
                    className="sr-only"
                  />
                  <span className="text-xs font-semibold">{g.label}</span>
                  <span className="text-[10px] text-fg-muted mt-0.5">{g.sub}</span>
                </label>
              ))}
            </div>
          </Field>

          {/* Activity level */}
          <Field label="Activity level" caps>
            <div className="space-y-1.5">
              {LEVELS.map(l => (
                <label
                  key={l.value}
                  className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 cursor-pointer hover:border-accent/40 transition-colors"
                >
                  <input
                    type="radio"
                    name="activityLevel"
                    value={l.value}
                    defaultChecked={currentActivity === l.value}
                    className="accent-accent"
                  />
                  <div>
                    <p className="text-xs font-medium">{l.label}</p>
                    <p className="text-[10px] text-fg-muted">{l.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </Field>

          <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

          <SubmitButton
            isPending={isPending}
            icon={<RefreshCw size={15} />}
            label="Recalculate my targets"
            pendingLabel="Recalculating…"
          />
        </form>
      )}
    </section>
  )
}
