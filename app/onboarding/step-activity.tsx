import type { ActivityLevel } from '@/lib/calculations'

const LEVELS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary',         label: 'Sedentary',          desc: 'Desk job, little or no exercise' },
  { value: 'lightly_active',    label: 'Lightly active',     desc: 'Light exercise 1–3 days/week' },
  { value: 'moderately_active', label: 'Moderately active',  desc: 'Moderate exercise 3–5 days/week' },
  { value: 'very_active',       label: 'Very active',        desc: 'Hard exercise 6–7 days/week' },
  { value: 'extra_active',      label: 'Extra active',       desc: 'Physical job + daily training' },
]

type Props = {
  activityLevel: ActivityLevel | ''
  onChange: (value: ActivityLevel) => void
  error?: string
}

export function StepActivity({ activityLevel, onChange, error }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Activity level</h2>
        <p className="text-sm text-fg-muted mt-1">Pick the option that best matches your typical week.</p>
      </div>

      <div className="space-y-3">
        {LEVELS.map(l => (
          <label
            key={l.value}
            className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
              activityLevel === l.value
                ? 'border-accent bg-accent/10'
                : 'border-border bg-surface hover:border-accent/40'
            }`}
          >
            <input
              type="radio"
              name="activityLevel"
              value={l.value}
              checked={activityLevel === l.value}
              onChange={() => onChange(l.value)}
              className="sr-only"
            />
            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
              activityLevel === l.value ? 'border-accent' : 'border-border'
            }`}>
              {activityLevel === l.value && (
                <div className="w-2 h-2 rounded-full bg-accent" />
              )}
            </div>
            <div>
              <p className="font-semibold leading-tight">{l.label}</p>
              <p className="text-xs text-fg-muted mt-0.5">{l.desc}</p>
            </div>
          </label>
        ))}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
