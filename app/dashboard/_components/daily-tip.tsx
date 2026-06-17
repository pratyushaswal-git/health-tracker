import Link from 'next/link'
import {
  Droplet, UtensilsCrossed, Dumbbell, Moon, Zap, Brain, Pill, ArrowRight,
} from 'lucide-react'
import { getDailyStatus, type DailyStatus } from '@/lib/dashboard/daily-status'

/**
 * Server component — a single contextual, motivational nudge below the cards.
 * Picks a RANDOM unmet check-in (re-rolled on every dashboard load, since this
 * renders per request) and shows a tappable tip that deep-links to that
 * tracker. Returns null once everything is logged, so the CelebrationBanner
 * takes over (the two are mutually exclusive).
 *
 * Why random and not a fixed priority: with a fixed order the user saw the same
 * tip (water) for most of the day until that one goal was hit. Rotating across
 * every still-pending check-in keeps the nudge fresh and surfaces all trackers.
 */

type TipKey =
  | 'water' | 'meals' | 'workout' | 'sleep' | 'energy' | 'meditation' | 'supplements'

const KEYS: TipKey[] = [
  'water', 'meals', 'workout', 'sleep', 'energy', 'meditation', 'supplements',
]

const TIPS: Record<
  TipKey,
  { icon: typeof Droplet; href: string; lines: string[] }
> = {
  water: {
    icon: Droplet,
    href: '/dashboard/water',
    lines: [
      'Start with a glass of water 💧',
      'Hydration check — log your first glass.',
      'A little water goes a long way. Tap to log.',
    ],
  },
  meals: {
    icon: UtensilsCrossed,
    href: '/dashboard/meals',
    lines: [
      "What did you eat today? Log your first meal.",
      'Track your fuel — add a meal.',
      'Log a meal to keep your macros on point.',
    ],
  },
  workout: {
    icon: Dumbbell,
    href: '/dashboard/workout',
    lines: [
      'Even 10 minutes counts — log a workout.',
      'Move a little today. Log a quick session.',
      'Get the blood flowing — log a workout.',
    ],
  },
  sleep: {
    icon: Moon,
    href: '/dashboard/sleep',
    lines: [
      "How'd you sleep? Log last night.",
      'Track your rest — add your sleep hours.',
      'Good sleep = good gains. Log it.',
    ],
  },
  energy: {
    icon: Zap,
    href: '/dashboard/energy',
    lines: [
      "How's your energy today? One tap.",
      'Check in on your energy level.',
      'High, medium, or low? Log your energy.',
    ],
  },
  meditation: {
    icon: Brain,
    href: '/dashboard/meditation',
    lines: [
      'Take 5 to breathe — log a meditation.',
      'A few mindful minutes? Log it here.',
      'Reset your mind. Start a quick session.',
    ],
  },
  supplements: {
    icon: Pill,
    href: '/dashboard/supplements',
    lines: [
      "Don't forget today's supplements.",
      'Tick off your pills for the day.',
      'Stay consistent — log your supplements.',
    ],
  },
}

// Map a tip key to its "done today?" flag (meals tip reads the calories check).
function isDone(status: DailyStatus, key: TipKey): boolean {
  switch (key) {
    case 'water': return status.water.done
    case 'meals': return status.calories.done
    case 'workout': return status.workout.done
    case 'sleep': return status.sleep.done
    case 'energy': return status.energy.done
    case 'meditation': return status.meditation.done
    case 'supplements': return status.supplements.done
  }
}

function unmetKeys(status: DailyStatus): TipKey[] {
  return KEYS.filter((key) => {
    // Supplements only count as a check-in if the user has active pills.
    if (key === 'supplements' && status.supplements.total === 0) return false
    return !isDone(status, key)
  })
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export async function DailyTip({
  userId,
  today,
}: {
  userId: string
  today: string
}) {
  const status = await getDailyStatus(userId, today)
  if (status.allDone) return null

  const pending = unmetKeys(status)
  if (pending.length === 0) return null

  // Random tracker + random phrasing, re-rolled on every dashboard load.
  const key = pickRandom(pending)
  const tip = TIPS[key]
  const Icon = tip.icon
  const text = pickRandom(tip.lines)

  return (
    <Link
      href={tip.href}
      className="mt-4 flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/[0.06] px-4 py-3.5 transition-all duration-200 hover:border-accent/60 hover:-translate-y-0.5 active:scale-[0.98]"
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
        <Icon size={18} className="text-accent" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-snug">{text}</p>
        <p className="mt-0.5 text-xs text-fg-muted">
          {status.doneCount}/{status.totalChecks} done today
        </p>
      </div>
      <span className="flex flex-shrink-0 items-center gap-1 text-xs font-medium text-accent">
        Log
        <ArrowRight size={14} />
      </span>
    </Link>
  )
}
