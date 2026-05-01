import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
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
      .select('daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target')
      .eq('id', user.id)
      .single(),
    supabase
      .from('meals')
      .select('id, time, meal_type, serving_multiplier, calories, protein_g, carbs_g, fat_g, foods(name, brand)')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('time', { ascending: true }),
    supabase
      .from('foods')
      .select('id, name, brand, serving_description, calories')
      .order('name'),
  ])

  const totals = (meals ?? []).reduce(
    (acc, m) => ({
      kcal: acc.kcal + Number(m.calories ?? 0),
      protein: acc.protein + Number(m.protein_g ?? 0),
      carbs: acc.carbs + Number(m.carbs_g ?? 0),
      fat: acc.fat + Number(m.fat_g ?? 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )

  const target = {
    kcal: profile?.daily_calorie_target ?? 2290,
    protein: profile?.daily_protein_target ?? 120,
    carbs: profile?.daily_carbs_target ?? 245,
    fat: profile?.daily_fat_target ?? 70,
  }

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <header>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-fg-muted hover:text-fg transition-colors"
          >
            <ArrowLeft size={14} />
            Dashboard
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Meals</h1>
        </header>

        {/* Totals */}
        <section className="bg-surface border border-border rounded-xl p-4">
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-xs uppercase tracking-widest text-fg-muted">Today</span>
            <div>
              <span className="font-mono text-3xl font-bold">{Math.round(totals.kcal)}</span>
              <span className="text-xs text-fg-muted ml-2">/ {target.kcal} kcal</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <MacroBar label="Protein" value={totals.protein} target={target.protein} unit="g" />
            <MacroBar label="Carbs"   value={totals.carbs}   target={target.carbs}   unit="g" />
            <MacroBar label="Fat"     value={totals.fat}     target={target.fat}     unit="g" />
          </div>
        </section>

        {/* Add meal */}
        <AddMealForm foods={foods ?? []} />

        {/* Today's meals */}
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today's meals</h2>
          {(meals ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">Nothing logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {meals!.map((m) => {
                // Supabase types relations as arrays; we flatten.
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
                    <form action={deleteMeal}>
                      <input type="hidden" name="id" value={m.id} />
                      <button
                        type="submit"
                        aria-label="Delete meal"
                        className="text-fg-muted hover:text-red-400 transition-colors p-2"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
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
  label, value, target, unit,
}: { label: string; value: number; target: number; unit: string }) {
  const pct = Math.min(100, (value / target) * 100)
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-fg-muted">{label}</span>
        <span className="font-mono">{Math.round(value)}{unit}</span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-bg">
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
