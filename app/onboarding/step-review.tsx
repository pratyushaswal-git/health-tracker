import { CheckCircle2 } from 'lucide-react'
import { bmiCategory, type CalculatorResult } from '@/lib/calculations'

type Props = {
  result: CalculatorResult
  isPending: boolean
}

export function StepReview({ result, isPending }: Props) {
  const category = bmiCategory(result.bmi)
  const categoryColor =
    category === 'Normal'      ? 'text-accent' :
    category === 'Underweight' ? 'text-yellow-400' :
    category === 'Overweight'  ? 'text-orange-400' :
    'text-red-400'

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Your plan</h2>
        <p className="text-sm text-fg-muted mt-1">Calculated from your stats. You can adjust these anytime in your profile.</p>
      </div>

      {/* Body stats */}
      <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
        <h3 className="text-xs uppercase tracking-widest text-fg-muted">Body</h3>
        <div className="grid grid-cols-3 gap-3">
          <Stat label="BMI" value={String(result.bmi)} badge={category} badgeColor={categoryColor} />
          <Stat label="BMR" value={String(result.bmr)} unit="kcal" />
          <Stat label="TDEE" value={String(result.tdee)} unit="kcal" />
        </div>
      </section>

      {/* Daily targets */}
      <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
        <h3 className="text-xs uppercase tracking-widest text-fg-muted">Daily targets</h3>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Calories"  value={String(result.calories)}      unit="kcal" accent />
          <Stat label="Water"     value={String(result.waterGlasses)} unit="glasses" />
          <Stat label="Protein"   value={String(result.proteinG)}       unit="g" />
          <Stat label="Carbs"     value={String(result.carbsG)}         unit="g" />
          <Stat label="Fat"       value={String(result.fatG)}           unit="g" />
        </div>
      </section>

      <p className="text-xs text-fg-muted text-center">
        Based on Mifflin-St Jeor formula. Fibre &amp; micronutrient targets use standard recommendations.
      </p>
    </div>
  )
}

function Stat({
  label,
  value,
  unit,
  badge,
  badgeColor,
  accent,
}: {
  label: string
  value: string
  unit?: string
  badge?: string
  badgeColor?: string
  accent?: boolean
}) {
  return (
    <div>
      <p className="text-xs text-fg-muted">{label}</p>
      <p className={`font-mono text-2xl font-bold leading-none mt-0.5 ${accent ? 'text-accent' : 'text-fg'}`}>
        {value}
        {unit && <span className="text-xs text-fg-muted font-normal ml-1">{unit}</span>}
      </p>
      {badge && <p className={`text-xs mt-0.5 ${badgeColor}`}>{badge}</p>}
    </div>
  )
}
