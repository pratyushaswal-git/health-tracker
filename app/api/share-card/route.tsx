import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createClient, getUser } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { getDailyStatus } from '@/lib/dashboard/daily-status'
import { getDashboardProfile } from '@/app/dashboard/_components/get-profile'
import { addDays, allInDates, streakFromDates } from '@/lib/streaks'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

const ACCENT = '#c8ff00'
const BG = '#0a0a0a'
const SURFACE = '#141414'
const BORDER = '#262626'
const FG = '#f0f0f0'
const MUTED = '#888888'
const STREAK_WINDOW = 90

// Module-cached so the icon is read from disk once, not on every share.
let iconDataUrl: string | null = null
async function getIconDataUrl(): Promise<string | null> {
  if (iconDataUrl) return iconDataUrl
  try {
    const buf = await readFile(join(process.cwd(), 'public', 'HealthTrackerIcon.png'))
    iconDataUrl = `data:image/png;base64,${buf.toString('base64')}`
    return iconDataUrl
  } catch {
    return null
  }
}

async function computeStreak(userId: string, today: string): Promise<number> {
  const supabase = await createClient()
  const start = addDays(today, -(STREAK_WINDOW - 1))
  const [profile, { data: water }, { data: meals }, { data: workouts }, { data: sleeps }, { data: energy }, { data: meditation }] =
    await Promise.all([
      getDashboardProfile(userId),
      supabase.from('water_logs').select('date, glasses_count').eq('user_id', userId).gte('date', start),
      supabase.from('meals').select('date').eq('user_id', userId).gte('date', start),
      supabase.from('workouts').select('date').eq('user_id', userId).gte('date', start),
      supabase.from('sleep_logs').select('date, hours').eq('user_id', userId).gte('date', start),
      supabase.from('energy_logs').select('date').eq('user_id', userId).gte('date', start),
      supabase.from('meditation_logs').select('date, minutes').eq('user_id', userId).gte('date', start),
    ])
  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const sets = {
    water: new Set((water ?? []).filter((r) => r.glasses_count >= waterTarget).map((r) => r.date)),
    meals: new Set((meals ?? []).map((r) => r.date)),
    workout: new Set((workouts ?? []).map((r) => r.date)),
    sleep: new Set((sleeps ?? []).filter((r) => Number(r.hours) > 0).map((r) => r.date)),
    energy: new Set((energy ?? []).map((r) => r.date)),
    meditation: new Set((meditation ?? []).filter((r) => Number(r.minutes) > 0).map((r) => r.date)),
  }
  return streakFromDates(allInDates(sets), today).current
}

// Small flame mark drawn inline so the image needs no emoji/network fetch.
function Flame({ size = 64, color = ACCENT }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2c1 4-2 5-2 8a2 2 0 0 0 4 0c0-1 0-1 .5-2 .8 1 1.5 2.3 1.5 4a4 4 0 1 1-8 0c0-3.5 3-5 4-10Z" />
    </svg>
  )
}

export async function GET() {
  const user = await getUser()
  if (!user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const limit = rateLimit(`share-card:${user.id}`)
  if (!limit.ok) {
    return new Response('Too many requests', {
      status: 429,
      headers: { 'Retry-After': String(limit.retryAfter) },
    })
  }

  const today = todayIST()
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  })

  const [status, profile, streak, icon] = await Promise.all([
    getDailyStatus(user.id, today),
    getDashboardProfile(user.id),
    computeStreak(user.id, today),
    getIconDataUrl(),
  ])

  const name = profile?.name ?? null

  const tiles: { label: string; value: string; sub: string; done: boolean }[] = [
    {
      label: 'WATER',
      value: String(status.water.count),
      sub: `of ${status.water.target} glasses`,
      done: status.water.done,
    },
    {
      label: 'CALORIES',
      value: status.calories.total.toLocaleString('en-IN'),
      sub: `of ${status.calories.target.toLocaleString('en-IN')} kcal`,
      done: status.calories.done,
    },
    {
      label: 'WORKOUT',
      value: status.workout.done ? String(status.workout.mins || status.workout.sessions) : '—',
      sub: status.workout.done
        ? status.workout.mins > 0
          ? `mins · ${status.workout.sessions} session${status.workout.sessions === 1 ? '' : 's'}`
          : `session${status.workout.sessions === 1 ? '' : 's'}`
        : 'not logged',
      done: status.workout.done,
    },
    {
      label: 'SLEEP',
      value: status.sleep.hours != null ? String(status.sleep.hours) : '—',
      sub: status.sleep.done ? 'hours' : 'not logged',
      done: status.sleep.done,
    },
    {
      label: 'ENERGY',
      value: status.energy.level
        ? status.energy.level.charAt(0).toUpperCase() + status.energy.level.slice(1)
        : '—',
      sub: status.energy.done ? 'today' : 'not logged',
      done: status.energy.done,
    },
    {
      label: 'MEDITATION',
      value: status.meditation.mins > 0 ? String(status.meditation.mins) : '—',
      sub: status.meditation.done ? 'mins' : 'not logged',
      done: status.meditation.done,
    },
  ]
  if (status.supplements.total > 0) {
    tiles.push({
      label: 'SUPPLEMENTS',
      value: String(status.supplements.taken),
      sub: `of ${status.supplements.total} taken`,
      done: status.supplements.done,
    })
  }

  const hasStreak = streak > 0
  const allDone = status.allDone

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1350px',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: BG,
          color: FG,
          padding: '72px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          {icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={icon} width={72} height={72} style={{ borderRadius: '18px' }} alt="" />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '20px' }}>
            <span style={{ fontSize: '34px', fontWeight: 700, letterSpacing: '-0.5px' }}>
              Health Tracker
            </span>
            <span style={{ fontSize: '24px', color: MUTED }}>{dateLabel}</span>
          </div>
        </div>

        {/* Hero */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '96px',
            marginBottom: '24px',
          }}
        >
          {hasStreak ? (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Flame size={110} />
              <span
                style={{
                  fontSize: '180px',
                  fontWeight: 800,
                  color: ACCENT,
                  lineHeight: 1,
                  marginLeft: '12px',
                }}
              >
                {streak}
              </span>
              <span
                style={{
                  fontSize: '44px',
                  fontWeight: 700,
                  color: FG,
                  marginLeft: '28px',
                  marginTop: '70px',
                }}
              >
                day streak
              </span>
            </div>
          ) : (
            <span style={{ fontSize: '96px', fontWeight: 800, color: ACCENT, lineHeight: 1 }}>
              Today&apos;s check-in
            </span>
          )}
          <span style={{ fontSize: '40px', color: MUTED, marginTop: '28px' }}>
            {allDone
              ? `${name ? name + ' is' : 'All'} all in for today — every check-in done.`
              : `${status.doneCount} of ${status.totalChecks} check-ins logged today.`}
          </span>
        </div>

        {/* Tiles grid */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            marginTop: '24px',
            width: '100%',
          }}
        >
          {tiles.map((t) => (
            <div
              key={t.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                width: '447px',
                height: '180px',
                margin: '0 18px 18px 0',
                padding: '28px 30px',
                borderRadius: '24px',
                border: `2px solid ${t.done ? ACCENT : BORDER}`,
                backgroundColor: t.done ? 'rgba(200,255,0,0.07)' : SURFACE,
              }}
            >
              <span
                style={{
                  fontSize: '24px',
                  letterSpacing: '3px',
                  color: t.done ? ACCENT : MUTED,
                }}
              >
                {t.label}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline' }}>
                <span style={{ fontSize: '64px', fontWeight: 800, lineHeight: 1 }}>{t.value}</span>
                <span style={{ fontSize: '26px', color: MUTED, marginLeft: '14px' }}>{t.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 'auto',
            paddingTop: '32px',
            borderTop: `2px solid ${BORDER}`,
            width: '100%',
          }}
        >
          <span style={{ fontSize: '28px', color: FG }}>Track your health, one tap at a time.</span>
          <span style={{ fontSize: '28px', fontWeight: 700, color: ACCENT }}>
            health-tracker-six-gilt.vercel.app
          </span>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
    },
  )
}
