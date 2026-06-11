import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { addDays } from '@/lib/streaks'
import { TrackerHeader } from '../_components/tracker-header'
import { MealsToday, type MealRow } from './meals-today'
import { getFoods, getFavoriteIds } from './foods-actions'
import type { Food } from './add-meal-form'

const HISTORY_DAYS = 30

// Smart default meal type from the IST wall-clock hour, so the picker opens on
// the meal the user is most likely logging right now.
function defaultMealTypeForHour(hour: number): string {
  if (hour < 11) return 'breakfast'
  if (hour < 16) return 'lunch'
  if (hour < 21) return 'dinner'
  return 'snack'
}

export default async function MealsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()
  const historyStart = addDays(today, -HISTORY_DAYS)

  const [
    { data: profile },
    { data: meals },
    { data: history },
    foods,
    favoriteIds,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_fiber_target',
      )
      .eq('id', user.id)
      .single(),
    supabase
      .from('meals')
      .select(
        'id, time, meal_type, serving_multiplier, calories, protein_g, carbs_g, fat_g, fiber_g, foods(name, brand)',
      )
      .eq('user_id', user.id)
      .eq('date', today)
      .order('time', { ascending: true }),
    // Last 30 days of logs (newest first) for recents / frequents / repeat.
    supabase
      .from('meals')
      .select('food_id, date, time')
      .eq('user_id', user.id)
      .gte('date', historyStart)
      .order('time', { ascending: false }),
    getFoods(),
    getFavoriteIds(),
  ])

  // ---- Derive favorites, recents, frequents, "did yesterday have meals" ----
  const foodById = new Map((foods as Food[]).map((f) => [f.id, f]))
  const hist = history ?? []
  const yesterday = addDays(today, -1)
  const hadYesterday = hist.some((r) => r.date === yesterday)

  // Favorites: resolve starred ids to foods, alphabetical.
  const favorites: Food[] = favoriteIds
    .map((id) => foodById.get(id))
    .filter((f): f is Food => Boolean(f))
    .sort((a, b) => a.name.localeCompare(b.name))

  // Recents: distinct food, most-recent first (history is already newest-first).
  const recentSeen = new Set<string>()
  const recents: Food[] = []
  for (const r of hist) {
    if (!r.food_id || recentSeen.has(r.food_id)) continue
    recentSeen.add(r.food_id)
    const f = foodById.get(r.food_id)
    if (f) recents.push(f)
    if (recents.length >= 8) break
  }

  // Frequents: by log count desc, excluding anything already in recents.
  const counts = new Map<string, number>()
  for (const r of hist) {
    if (!r.food_id) continue
    counts.set(r.food_id, (counts.get(r.food_id) ?? 0) + 1)
  }
  const frequents: Food[] = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
    .filter((id) => !recentSeen.has(id))
    .map((id) => foodById.get(id))
    .filter((f): f is Food => Boolean(f))
    .slice(0, 8)

  const istHour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hour12: false,
    }).format(new Date()),
  )
  const defaultMealType = defaultMealTypeForHour(istHour)

  // Normalise the Supabase nested-relation shape (foods may come back as an
  // array or a single object) into the flat MealRow the client list expects.
  const initialMeals: MealRow[] = (meals ?? []).map((m) => {
    const food = Array.isArray(m.foods) ? m.foods[0] : m.foods
    return {
      id: m.id,
      meal_type: m.meal_type,
      serving_multiplier: Number(m.serving_multiplier),
      calories: Number(m.calories),
      foods: food ? { name: food.name, brand: food.brand } : null,
    }
  })

  const totals = (meals ?? []).reduce(
    (acc, m) => ({
      kcal:    acc.kcal    + Number(m.calories   ?? 0),
      protein: acc.protein + Number(m.protein_g  ?? 0),
      carbs:   acc.carbs   + Number(m.carbs_g    ?? 0),
      fat:     acc.fat     + Number(m.fat_g      ?? 0),
      fiber:   acc.fiber   + Number(m.fiber_g    ?? 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
  )

  const target = {
    kcal:    profile?.daily_calorie_target       ?? 2290,
    protein: profile?.daily_protein_target       ?? 120,
    carbs:   profile?.daily_carbs_target         ?? 245,
    fat:     profile?.daily_fat_target           ?? 70,
    fiber:   profile?.daily_fiber_target         ?? 30,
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

        <MealsToday
          foods={foods}
          initialMeals={initialMeals}
          favorites={favorites}
          favoriteIds={favoriteIds}
          recents={recents}
          frequents={frequents}
          hadYesterday={hadYesterday}
          defaultMealType={defaultMealType}
        />
      </div>
    </main>
  )
}

function MacroBar({
  label, value, target, unit,
}: {
  label: string
  value: number
  target: number
  unit: string
}) {
  const over = value > target
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0
  const display = Math.round(value).toString()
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
