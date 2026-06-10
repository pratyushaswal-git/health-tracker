import { getDailyStatus } from '@/lib/dashboard/daily-status'
import { CelebrationClient } from './celebration-client'

/**
 * Server component — renders a celebratory line below the dashboard cards
 * IF AND ONLY IF every daily check-in is complete for today.
 *
 * "Daily check-ins" mirrors the dashboard cards (post-Task-4, no weight/body):
 *   • Water goal hit
 *   • At least one meal logged
 *   • Workout logged (any type, incl. rest)
 *   • Sleep logged
 *   • Energy logged
 *   • Meditation done (any minutes today)
 *   • Supplements: all active pills checked off (skipped if user has no pills)
 *
 * No state, no persistence — purely derived from today's data. Refreshing
 * recomputes from the DB.
 */
export async function CelebrationBanner({
  userId,
  today,
}: {
  userId: string
  today: string
}) {
  const { allDone } = await getDailyStatus(userId, today)

  if (!allDone) return null

  return (
    <CelebrationClient>
      <div className="mt-8 rounded-xl border border-accent/40 bg-accent/10 px-5 py-4 text-center animate-celebrate animate-goal-glow">
        <p className="text-sm font-semibold text-accent tracking-wide">
          🔥 All in for today. Well done.
        </p>
        <p className="mt-1 text-xs text-fg-muted">
          Every daily check-in complete. See you tomorrow.
        </p>
      </div>
    </CelebrationClient>
  )
}
