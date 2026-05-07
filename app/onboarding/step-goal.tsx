import type { FitnessGoal } from '@/lib/calculations'

const GOALS: { value: FitnessGoal; label: string; sub: string }[] = [
  { value: 'lose_fast',    label: 'Lose weight (fast)',  sub: '−0.5 kg/week · 500 kcal deficit' },
  { value: 'lose_slow',    label: 'Lose weight (slow)',  sub: '−0.25 kg/week · 250 kcal deficit' },
  { value: 'maintain',     label: 'Maintain weight',     sub: 'Match your daily energy burn' },
  { value: 'gain_muscle',  label: 'Build muscle',        sub: '+300 kcal surplus · high protein' },
]

type Props = {
  fitnessGoal: FitnessGoal | ''
  onChange: (value: FitnessGoal) => void
  error?: string
}

export function StepGoal({ fitnessGoal, onChange, error }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Your goal</h2>
        <p className="text-sm text-fg-muted mt-1">This shapes your daily calorie target.</p>
      </div>

      <div className="space-y-3">
        {GOALS.map(g => (
          <label
            key={g.value}
            className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
              fitnessGoal === g.value
                ? 'border-accent bg-accent/10'
                : 'border-border bg-surface hover:border-accent/40'
            }`}
          >
            <input
              type="radio"
              name="fitnessGoal"
              value={g.value}
              checked={fitnessGoal === g.value}
              onChange={() => onChange(g.value)}
              className="sr-only"
            />
            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
              fitnessGoal === g.value ? 'border-accent' : 'border-border'
            }`}>
              {fitnessGoal === g.value && (
                <div className="w-2 h-2 rounded-full bg-accent" />
              )}
            </div>
            <div>
              <p className="font-semibold leading-tight">{g.label}</p>
              <p className="text-xs text-fg-muted mt-0.5">{g.sub}</p>
            </div>
          </label>
        ))}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
