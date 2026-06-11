import Link from 'next/link'
import { Droplet, Flame, Dumbbell, Moon, Zap, Brain, Pill } from 'lucide-react'
import { CountUp } from './count-up'
import { getDailyStatus } from '@/lib/dashboard/daily-status'

// ---- Skeletons --------------------------------------------------------------

export function CardSkeleton() {
  return (
    <div className="rounded-xl min-h-[110px] border border-border animate-shimmer" />
  )
}

export function WideCardSkeleton() {
  return (
    <div className="col-span-2 rounded-xl min-h-[110px] border border-border animate-shimmer" />
  )
}

/** Full grid skeleton for the single dashboard-cards Suspense boundary. */
export function DashboardCardsSkeleton() {
  return (
    <section className="grid grid-cols-2 gap-3">
      <div className="col-span-2"><WideCardSkeleton /></div>
      {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
    </section>
  )
}

// ---- Shared presentational card ---------------------------------------------

type CardUIProps = {
  label: string
  icon: typeof Droplet
  value: string
  unit: string
  href?: string
  progress?: number
  complete?: boolean
  overTarget?: boolean
}

function CardUI({ label, icon: Icon, value, unit, href, progress, complete, overTarget }: CardUIProps) {
  const inner = (
    <div
      className={`rounded-xl p-4 min-h-[110px] flex flex-col justify-between border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(0,0,0,0.45)] ${
        overTarget
          ? 'bg-red-500/5 border-red-500/50 hover:border-red-500'
          : complete
            ? 'bg-accent/5 border-accent/50 hover:border-accent'
            : 'bg-surface border-border hover:border-accent/40'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs uppercase tracking-widest truncate ${
            overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'
          }`}
        >
          {label}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Over-target lives in the header so the body height never changes. */}
          {overTarget && (
            <span className="text-[9px] uppercase tracking-widest font-bold text-red-400 bg-red-500/10 border border-red-500/40 rounded px-1.5 py-0.5 leading-none">
              Over
            </span>
          )}
          <Icon
            size={16}
            className={overTarget ? 'text-red-400' : complete ? 'text-accent' : 'text-fg-muted'}
            fill={complete || overTarget ? 'currentColor' : 'none'}
            strokeWidth={complete || overTarget ? 0 : 2}
          />
        </div>
      </div>
      <div>
        {/* Number on its own line; unit stacked beneath and truncated so a
            4-digit value (e.g. calories) can never wrap and grow the card. */}
        <CountUp
          value={value}
          className="block font-mono text-3xl font-bold leading-none tabular-nums"
        />
        <span
          className={`block mt-1 text-xs truncate ${overTarget ? 'text-red-400' : 'text-fg-muted'}`}
        >
          {unit}
        </span>
        {progress !== undefined && (
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg">
            <div
              className={`h-full transition-all duration-300 ${overTarget ? 'bg-red-500' : 'bg-accent'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  )
  return href ? (
    <Link href={href} className="block active:scale-95 active:opacity-80 transition-transform duration-100">
      {inner}
    </Link>
  ) : (
    <div>{inner}</div>
  )
}

// ---- The card grid ----------------------------------------------------------

/**
 * Renders the whole dashboard card grid from ONE `getDailyStatus` batch.
 *
 * Previously each card ran its own Supabase query AND the tip box / celebration
 * banner re-queried the same per-tracker data via `getDailyStatus` — roughly
 * double the round-trips. Now every card reads the cached status, so the
 * dashboard pays for that batch exactly once (shared with the tip + banner via
 * React `cache()`). All cards resolve together, which is fine: the batch is a
 * flat parallel `Promise.all` co-located with the DB.
 */
export async function DashboardCards({ userId, today }: { userId: string; today: string }) {
  const s = await getDailyStatus(userId, today)

  const w = s.water
  const c = s.calories
  const wo = s.workout
  const sl = s.sleep
  const en = s.energy
  const md = s.meditation
  const sp = s.supplements

  const workoutValue = wo.sessions === 0 ? '—' : wo.mins > 0 ? String(wo.mins) : String(wo.sessions)
  const workoutUnit =
    wo.sessions === 0
      ? 'not logged'
      : wo.mins > 0
        ? `mins · ${wo.sessions} session${wo.sessions === 1 ? '' : 's'}`
        : `session${wo.sessions === 1 ? '' : 's'}`

  return (
    <section className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <CardUI
          label="Water"
          icon={Droplet}
          value={String(w.count)}
          unit={`/ ${w.target} glasses`}
          href="/dashboard/water"
          progress={Math.min(100, (w.count / w.target) * 100)}
          complete={w.done}
        />
      </div>

      <CardUI
        label="Calories"
        icon={Flame}
        value={String(c.total)}
        unit={`/ ${c.target} kcal`}
        href="/dashboard/meals"
        progress={Math.min(100, (c.total / c.target) * 100)}
        complete={c.done}
        overTarget={c.over}
      />

      <CardUI
        label="Workout"
        icon={Dumbbell}
        value={workoutValue}
        unit={workoutUnit}
        href="/dashboard/workout"
        complete={wo.done}
      />

      <CardUI
        label="Sleep"
        icon={Moon}
        value={sl.hours ? String(sl.hours) : '—'}
        unit="hours"
        href="/dashboard/sleep"
        complete={sl.done}
      />

      <CardUI
        label="Energy"
        icon={Zap}
        value={en.level ? en.level.charAt(0).toUpperCase() + en.level.slice(1) : '—'}
        unit={en.level ? 'today' : 'not logged'}
        href="/dashboard/energy"
        complete={en.done}
      />

      <CardUI
        label="Meditation"
        icon={Brain}
        value={md.mins > 0 ? String(md.mins) : '—'}
        unit={md.mins > 0 ? 'mins today' : 'not logged'}
        href="/dashboard/meditation"
        complete={md.done}
      />

      <CardUI
        label="Supplements"
        icon={Pill}
        value={sp.total === 0 ? '—' : String(sp.taken)}
        unit={sp.total === 0 ? 'not set up' : sp.done ? `/ ${sp.total} all taken` : `/ ${sp.total} taken`}
        href="/dashboard/supplements"
        progress={sp.total > 0 ? Math.round((sp.taken / sp.total) * 100) : undefined}
        complete={sp.done}
      />
    </section>
  )
}
