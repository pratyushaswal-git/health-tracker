type Props = {
  weightKg: string
  heightCm: string
  onChange: (field: 'weightKg' | 'heightCm', value: string) => void
  errors: Partial<Record<'weightKg' | 'heightCm', string>>
}

export function StepBody({ weightKg, heightCm, onChange, errors }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Body stats</h2>
        <p className="text-sm text-fg-muted mt-1">Used to calculate your calorie needs accurately.</p>
      </div>

      <div className="space-y-4">
        <Field label="Current weight (kg)">
          <input
            type="number"
            inputMode="decimal"
            value={weightKg}
            onChange={e => onChange('weightKg', e.target.value)}
            placeholder="e.g. 95"
            min="20"
            max="500"
            step="0.1"
            className="w-full bg-bg border border-border rounded-md px-3 py-3 text-fg font-mono focus:outline-none focus:border-accent"
          />
          {errors.weightKg && <p className="text-xs text-red-400 mt-1">{errors.weightKg}</p>}
        </Field>

        <Field label="Height (cm)">
          <input
            type="number"
            inputMode="decimal"
            value={heightCm}
            onChange={e => onChange('heightCm', e.target.value)}
            placeholder="e.g. 174"
            min="50"
            max="300"
            step="0.1"
            className="w-full bg-bg border border-border rounded-md px-3 py-3 text-fg font-mono focus:outline-none focus:border-accent"
          />
          {errors.heightCm && <p className="text-xs text-red-400 mt-1">{errors.heightCm}</p>}
        </Field>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-fg-muted mb-1.5 uppercase tracking-widest">{label}</label>
      {children}
    </div>
  )
}
