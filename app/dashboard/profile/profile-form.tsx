'use client'

import { useActionState } from 'react'
import { Save } from 'lucide-react'
import { updateProfile } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

export type Profile = {
  name: string | null
  daily_calorie_target: number
  daily_protein_target: number
  daily_carbs_target: number
  daily_fat_target: number
  daily_fiber_target: number
  daily_water_glasses_target: number
  daily_iron_target_mg: number
  daily_calcium_target_mg: number
  daily_b12_target_mcg: number
  daily_zinc_target_mg: number
  height_cm: number | null
  weight_kg_starting: number | null
  goal_weight_kg: number | null
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateProfile, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      {/* About */}
      <Card title="About">
        <Field label="Name">
          <input
            type="text"
            name="name"
            defaultValue={profile.name ?? ''}
            placeholder="Your name"
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent"
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Height (cm)">
            <NumberInput name="height_cm" value={profile.height_cm} step="0.1" />
          </Field>
          <Field label="Start (kg)">
            <NumberInput name="weight_kg_starting" value={profile.weight_kg_starting} step="0.1" />
          </Field>
          <Field label="Goal (kg)">
            <NumberInput name="goal_weight_kg" value={profile.goal_weight_kg} step="0.1" />
          </Field>
        </div>
      </Card>

      {/* Daily targets — macros */}
      <Card title="Daily targets · macros">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories (kcal)">
            <NumberInput name="daily_calorie_target" value={profile.daily_calorie_target} />
          </Field>
          <Field label="Water (glasses × 250ml)">
            <NumberInput name="daily_water_glasses_target" value={profile.daily_water_glasses_target} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Protein (g)">
            <NumberInput name="daily_protein_target" value={profile.daily_protein_target} />
          </Field>
          <Field label="Carbs (g)">
            <NumberInput name="daily_carbs_target" value={profile.daily_carbs_target} />
          </Field>
          <Field label="Fat (g)">
            <NumberInput name="daily_fat_target" value={profile.daily_fat_target} />
          </Field>
          <Field label="Fibre (g)">
            <NumberInput name="daily_fiber_target" value={profile.daily_fiber_target} />
          </Field>
        </div>
      </Card>

      {/* Daily targets — micros */}
      <Card title="Daily targets · micros">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Iron (mg)">
            <NumberInput name="daily_iron_target_mg" value={profile.daily_iron_target_mg} step="0.1" />
          </Field>
          <Field label="Calcium (mg)">
            <NumberInput name="daily_calcium_target_mg" value={profile.daily_calcium_target_mg} />
          </Field>
          <Field label="Vitamin B12 (mcg)">
            <NumberInput name="daily_b12_target_mcg" value={profile.daily_b12_target_mcg} step="0.1" />
          </Field>
          <Field label="Zinc (mg)">
            <NumberInput name="daily_zinc_target_mg" value={profile.daily_zinc_target_mg} step="0.1" />
          </Field>
        </div>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
      >
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Save size={16} />}
        {isPending ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-fg-muted mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function NumberInput({
  name,
  value,
  step = '1',
}: {
  name: string
  value: number | null
  step?: string
}) {
  return (
    <input
      type="number"
      name={name}
      defaultValue={value ?? ''}
      step={step}
      min="0"
      inputMode="decimal"
      placeholder="—"
      className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
    />
  )
}
