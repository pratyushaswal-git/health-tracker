// Pure, dependency-free streak + insight helpers. All functions operate on
// plain `YYYY-MM-DD` date strings so they're trivially unit-testable and have
// no DB or timezone coupling (callers pass IST-anchored dates).

/** Add `delta` days to an ISO date string. Uses UTC noon to avoid DST drift. */
export function addDays(iso: string, delta: number): string {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

function isNextDay(a: string, b: string): boolean {
  return addDays(a, 1) === b
}

export type Streak = { current: number; best: number }

/**
 * Given a set of dates on which an activity "counts", return:
 *  - current: length of the consecutive run ending today (or yesterday, so the
 *    streak doesn't read 0 earlier in the day before you've logged).
 *  - best: the longest consecutive run anywhere in the set.
 */
export function streakFromDates(activeDates: Set<string>, today: string): Streak {
  if (activeDates.size === 0) return { current: 0, best: 0 }

  const sorted = Array.from(activeDates).sort()

  // Best run
  let best = 1
  let run = 1
  for (let i = 1; i < sorted.length; i++) {
    run = isNextDay(sorted[i - 1], sorted[i]) ? run + 1 : 1
    if (run > best) best = run
  }

  // Current run — anchor at today if logged, else yesterday (grace for "today
  // not done yet"), else the streak is broken.
  let anchor: string | null = null
  if (activeDates.has(today)) anchor = today
  else if (activeDates.has(addDays(today, -1))) anchor = addDays(today, -1)

  let current = 0
  if (anchor) {
    current = 1
    let d = addDays(anchor, -1)
    while (activeDates.has(d)) {
      current++
      d = addDays(d, -1)
    }
  }

  return { current, best }
}

/**
 * Intersection of per-tracker date sets → the set of "all-in" days where every
 * core check-in was completed. Supplements are intentionally excluded: their
 * historical completion depends on which pills were active on each past day,
 * which we don't store, so including them would misreport old days.
 */
export function allInDates(sets: {
  water: Set<string>
  meals: Set<string>
  workout: Set<string>
  sleep: Set<string>
  energy: Set<string>
  meditation: Set<string>
}): Set<string> {
  const result = new Set<string>()
  // Iterate the smallest set for efficiency — but correctness only needs us to
  // check membership in all six, so iterate water (cheap enough at our scale).
  for (const d of sets.water) {
    if (
      sets.meals.has(d) &&
      sets.workout.has(d) &&
      sets.sleep.has(d) &&
      sets.energy.has(d) &&
      sets.meditation.has(d)
    ) {
      result.add(d)
    }
  }
  return result
}
