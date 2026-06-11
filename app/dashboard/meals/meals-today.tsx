'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { UtensilsCrossed, RotateCcw } from 'lucide-react'
import { DeleteConfirm } from '../_components/delete-confirm'
import { EmptyState } from '../_components/empty-state'
import { AddMealForm, type Food } from './add-meal-form'
import { deleteMeal, repeatYesterday } from './actions'
import { tap, success } from '@/lib/haptics'

export type MealRow = {
  id: string
  meal_type: string
  serving_multiplier: number
  calories: number
  foods: { name: string; brand: string | null } | null
  /** True for a not-yet-confirmed optimistic insert (renders dimmed, no delete). */
  optimistic?: boolean
}

/**
 * Client wrapper owning today's meal list as optimistic state. The add-meal
 * form (rendered here) appends a row the instant it's submitted; the server
 * enriches macros/micros and revalidates, replacing the optimistic row.
 *
 * Note: the calorie/macro totals above this section stay server-computed —
 * they reconcile on revalidation, since the optimistic row only carries
 * calories (not the full micronutrient breakdown).
 */
export function MealsToday({
  foods,
  initialMeals,
  favorites,
  favoriteIds,
  recents,
  frequents,
  hadYesterday,
  defaultMealType,
}: {
  foods: Food[]
  initialMeals: MealRow[]
  favorites: Food[]
  favoriteIds: string[]
  recents: Food[]
  frequents: Food[]
  hadYesterday: boolean
  defaultMealType: string
}) {
  const [meals, addOptimistic] = useOptimistic(
    initialMeals,
    (state: MealRow[], row: MealRow) => [...state, row],
  )

  const [repeatPending, startRepeat] = useTransition()
  const [repeatError, setRepeatError] = useState<string | null>(null)

  function handleRepeatYesterday() {
    tap()
    setRepeatError(null)
    startRepeat(async () => {
      const res = await repeatYesterday()
      if (res.ok) success()
      else setRepeatError(res.error ?? 'Could not repeat yesterday')
    })
  }

  return (
    <>
      <AddMealForm
        foods={foods}
        favorites={favorites}
        favoriteIds={favoriteIds}
        recents={recents}
        frequents={frequents}
        defaultMealType={defaultMealType}
        onOptimisticAdd={addOptimistic}
      />

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today&apos;s meals</h2>
        {meals.length === 0 ? (
          <div className="space-y-3">
            <EmptyState
              icon={UtensilsCrossed}
              label="No meals logged today."
              hint="Search the library above to add your first one."
              compact
            />
            {hadYesterday && (
              <>
                <button
                  type="button"
                  onClick={handleRepeatYesterday}
                  disabled={repeatPending}
                  className="w-full bg-bg border border-border text-fg font-medium rounded-md py-2.5 hover:border-accent transition-colors active:scale-95 disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {repeatPending
                    ? <span className="h-4 w-4 rounded-full border-2 border-border/50 border-t-fg animate-spin" />
                    : <RotateCcw size={16} />}
                  {repeatPending ? 'Repeating…' : "Repeat yesterday's meals"}
                </button>
                {repeatError && (
                  <p className="text-xs text-red-400 text-center">{repeatError}</p>
                )}
              </>
            )}
          </div>
        ) : (
          <ul className="space-y-2">
            {meals.map((m) => (
              <li
                key={m.id}
                className={`bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3 transition-opacity ${
                  m.optimistic ? 'opacity-50' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm truncate">
                    {m.foods?.brand ? `${m.foods.brand} — ` : ''}{m.foods?.name ?? 'Unknown'}
                  </p>
                  <p className="text-xs text-fg-muted capitalize">
                    {m.meal_type} · {m.serving_multiplier}× · {Math.round(Number(m.calories))} kcal
                  </p>
                </div>
                {m.optimistic ? (
                  <span className="h-4 w-4 rounded-full border-2 border-fg-muted/20 border-t-fg-muted animate-spin shrink-0" />
                ) : (
                  <DeleteConfirm
                    title="Delete meal?"
                    description={`Remove ${m.foods?.name ?? 'this meal'} (${Math.round(Number(m.calories))} kcal) from today's log.`}
                    onConfirm={deleteMeal.bind(null, m.id)}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
