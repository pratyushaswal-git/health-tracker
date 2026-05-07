import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { DeleteConfirm } from '../_components/delete-confirm'
import { AddMealForm } from './add-meal-form'
import { deleteMeal } from './actions'

export default async function MealsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  const [
    { data: profile },
    { data: meals },
    { data: foods },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_fiber_target, daily_iron_target_mg, daily_calcium_target_mg, daily_b12_target_mcg, daily_zinc_target_mg',
      )
      .eq('id', user.id)
      .single(),
    supabase
      .from('meals')
      .select(
        'id, time, meal_type, serving_multiplier, calories, protein_g, carbs_g, fat_g, fiber_g, iron_mg, calcium_mg, b12_mcg, zinc_mg, foods(name, brand)',
      )
      .eq('user_id', user.id)
      .eq('date', today)
      .order('time', { ascending: true }),
    supabase
      .from('foods')
      .select('id, name, brand, category, serving_description, calories')
      .order('name'),
  ])

  const totals = (meals ?? []).reduce(
    (acc, m) => ({
      kcal:    acc.kcal    + Number(m.calories   ?? 0),
      protein: acc.protein + Number(m.protein_g  ?? 0),
      carbs:   acc.carbs   + Number(m.carbs_g    ?? 0),
      fat:     acc.fat     + Number(m.fat_g      ?? 0),
      fiber:   acc.fiber   + Number(m.fiber_g    ?? 0),
      iron:    acc.iron    + Number(m.iron_mg    ?? 0),
      calcium: acc.calcium + Number(m.calcium_mg ?? 0),
      b12:     acc.b12     + Number(m.b12_mcg    ?? 0),
      zinc:    acc.zinc    + Number(m.zinc_mg    ?? 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0, b12: 0, zinc: 0 },
  )

  const target = {
    kcal:    profile?.daily_calorie_target       ?? 2290,
    protein: profile?.daily_protein_target       ?? 120,
    carbs:   profile?.daily_carbs_target         ?? 245,
    fat:     profile?.daily_fat_target           ?? 70,
    fiber:   profile?.daily_fiber_target         ?? 30,
    iron:    Number(profile?.daily_iron_target_mg    ?? 8),
    calcium: Number(profile?.daily_calcium_target_mg ?? 1000),
    b12:     Number(profile?.daily_b12_target_mcg    ?? 2.4),
    zinc:    Number(profile?.daily_zinc_target_mg    ?? 11),
  }

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Meals" />

        {(() => {
          const kcalOver = totals.kcal > target.kcal
          return (
            <section
              className={`rounded-xl p-4 border ${
                kcalOver ? 'bg-red-500/5 border-red-500/40' : 'bg-surface border-border'
              }`}
            >
              <div className="flex items-baseline justify-between mb-1">
                <span
                  className={`text-xs uppercase tracking-widest ${
                    kcalOver ? 'text-red-400' : 'text-fg-muted'
                  }`}
                >
                  Today
                </span>
                <div>
                  <span
                    className={`font-mono text-3xl font-bold ${
                      kcalOver ? 'text-red-400' : ''
                    }`}
                  >
                    {Math.round(totals.kcal)}
                  </span>
                  <span className="text-xs text-fg-muted ml-2">/ {target.kcal} kcal</span>
                </div>
              </div>
              {kcalOver && (
                <p className="mb-3 text-[10px] uppercase tracking-widest text-red-400 font-semibold">
                  Over target · +{Math.round(totals.kcal - target.kcal)} kcal
                </p>
              )}
              <div className="grid grid-cols-2 gap-3 mt-3">
                <MacroBar label="Protein" value={totals.protein} target={target.protein} unit="g" />
                <MacroBar label="Carbs"   value={totals.carbs}   target={target.carbs}   unit="g" />
                <MacroBar label="Fat"     value={totals.fat}     target={target.fat}     unit="g" />
                <MacroBar label="Fibre"   value={totals.fiber}   target={target.fiber}   unit="g" />
              </div>
            </section>
          )
        })()}

        <section className="bg-surface border border-border rounded-xl p-4">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted mb-3">Micronutrients</h2>
          <div className="grid grid-cols-2 gap-3">
            <MacroBar label="Iron"    value={totals.iron}    target={target.iron}    unit="mg"  decimals={1} />
            <MacroBar label="Calcium" value={totals.calcium} target={target.calcium} unit="mg"  decimals={0} />
            <MacroBar label="B12"     value={totals.b12}     target={target.b12}     unit="mcg" decimals={1} />
            <MacroBar label="Zinc"    value={totals.zinc}    target={target.zinc}    unit="mg"  decimals={1} />
          </div>
        </section>

        <AddMealForm foods={foods ?? []} />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today's meals</h2>
          {(meals ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">Nothing logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {meals!.map((m) => {
                const food = Array.isArray(m.foods) ? m.foods[0] : m.foods
                return (
                  <li
                    key={m.id}
                    className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm truncate">
                        {food?.brand ? `${food.brand} — ` : ''}{food?.name ?? 'Unknown'}
                      </p>
                      <p className="text-xs text-fg-muted capitalize">
                        {m.meal_type} · {m.serving_multiplier}× · {Math.round(Number(m.calories))} kcal
                      </p>
                    </div>
                    <DeleteConfirm
                      title="Delete meal?"
                      description={`Remove ${food?.name ?? 'this meal'} (${Math.round(Number(m.calories))} kcal) from today's log.`}
                      onConfirm={deleteMeal.bind(null, m.id)}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

function MacroBar({
  label, value, target, unit, decimals = 0,
}: {
  label: string
  value: number
  target: number
  unit: string
  decimals?: number
}) {
  const over = value > target
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0
  const display = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className={over ? 'text-red-400' : 'text-fg-muted'}>{label}</span>
        <span className={`font-mono ${over ? 'text-red-400' : ''}`}>
          {display}{unit}
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-bg">
        <div
          className={`h-full ${over ? 'bg-red-500' : 'bg-accent'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {over && (
        <p className="mt-1 text-[9px] uppercase tracking-widest text-red-400 font-semibold">
          Over
        </p>
      )}
    </div>
  )
}
