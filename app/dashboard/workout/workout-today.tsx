'use client'

import { useOptimistic } from 'react'
import { Dumbbell } from 'lucide-react'
import { DeleteConfirm } from '../_components/delete-confirm'
import { EmptyState } from '../_components/empty-state'
import { WorkoutForm } from './workout-form'
import { deleteWorkout } from './actions'

export type WorkoutRow = {
  id: string
  type: string
  duration_mins: number | null
  notes: string | null
  created_at: string
  /** True for a not-yet-confirmed optimistic insert (renders dimmed, no delete). */
  optimistic?: boolean
}

/**
 * Client wrapper owning today's workout list as optimistic state. The form
 * (rendered here) prepends a row the instant it's submitted; when the server
 * action finishes and revalidates, `initial` updates and the optimistic row
 * is replaced by the real one.
 */
export function WorkoutToday({ initial }: { initial: WorkoutRow[] }) {
  const [workouts, addOptimistic] = useOptimistic(
    initial,
    (state: WorkoutRow[], row: WorkoutRow) => [row, ...state],
  )

  return (
    <>
      <WorkoutForm onOptimisticAdd={addOptimistic} />

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today</h2>
        {workouts.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            label="No workouts logged today."
            hint="Pick a type above and log your first session."
            compact
          />
        ) : (
          <ul className="space-y-2">
            {workouts.map((w) => (
              <li
                key={w.id}
                className={`bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3 transition-opacity ${
                  w.optimistic ? 'opacity-50' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm capitalize">
                    {w.type}
                    {w.duration_mins != null && (
                      <span className="text-fg-muted"> · {w.duration_mins} mins</span>
                    )}
                  </p>
                  {w.notes && <p className="text-xs text-fg-muted truncate">{w.notes}</p>}
                </div>
                {w.optimistic ? (
                  <span className="h-4 w-4 rounded-full border-2 border-fg-muted/20 border-t-fg-muted animate-spin shrink-0" />
                ) : (
                  <DeleteConfirm
                    title="Delete workout?"
                    description={`Remove this ${w.type}${w.duration_mins != null ? ` (${w.duration_mins} mins)` : ''} from today's log.`}
                    onConfirm={deleteWorkout.bind(null, w.id)}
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
