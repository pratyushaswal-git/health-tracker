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
// Give the cold render (next/og WASM init + font parsing + rasterisation)
// headroom so the first invocation doesn't 504 before it warms up.
export const maxDuration = 60

const ACCENT = '#c8ff00'
const BG = '#0a0a0a'
const SURFACE = '#141414'
const FG = '#f0f0f0'
const MUTED = '#a1a1a1'
const STREAK_WINDOW = 90

const FONT_DIR = join(process.cwd(), 'app', 'api', 'share-card', 'fonts')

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

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 700; style: 'normal' }

// Bundled Geist + Geist Mono TTFs (OFL). Read once, module-cached. If any read
// fails the route still renders with Satori's built-in sans (never 500s).
let fontsCache: Font[] | null = null
async function getFonts(): Promise<Font[]> {
  if (fontsCache) return fontsCache
  try {
    const read = async (file: string) => {
      const buf = await readFile(join(FONT_DIR, file))
      // Slice to a clean ArrayBuffer (Buffer may be a view into a larger pool).
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
    }
    const [geist, geistBold, mono, monoBold] = await Promise.all([
      read('Geist-Regular.ttf'),
      read('Geist-Bold.ttf'),
      read('GeistMono-Medium.ttf'),
      read('GeistMono-Bold.ttf'),
    ])
    fontsCache = [
      { name: 'Geist', data: geist, weight: 400, style: 'normal' },
      { name: 'Geist', data: geistBold, weight: 700, style: 'normal' },
      { name: 'Geist Mono', data: mono, weight: 500, style: 'normal' },
      { name: 'Geist Mono', data: monoBold, weight: 700, style: 'normal' },
    ]
    return fontsCache
  } catch {
    return []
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

// Accent check for completed tiles.
function Check({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export async function GET(request: Request) {
  // Warm-up path: the dashboard fires this on load so the next/og WASM + the 4
  // Geist fonts initialise on the lambda *before* the user taps Share. Skips
  // auth, rate-limit and all DB work — it exists purely to absorb the cold
  // start in the background, so the real render hits a warm instance and
  // succeeds on the first tap. See share-button.tsx.
  if (new URL(request.url).searchParams.get('warm') === '1') {
    return renderWarmPixel()
  }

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

  const [status, profile, streak] = await Promise.all([
    getDailyStatus(user.id, today),
    getDashboardProfile(user.id),
    computeStreak(user.id, today),
  ])

  const name = profile?.name ?? null

  const tiles: Tile[] = [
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

  return renderShareCard({
    dateLabel,
    name,
    tiles,
    streak,
    allDone: status.allDone,
    doneCount: status.doneCount,
    totalChecks: status.totalChecks,
  })
}

type Tile = { label: string; value: string; sub: string; done: boolean }

type CardData = {
  dateLabel: string
  name: string | null
  tiles: Tile[]
  streak: number
  allDone: boolean
  doneCount: number
  totalChecks: number
}

// Tiny render used only by the ?warm=1 path. Touches getFonts() + getIconDataUrl()
// so their module caches populate, and emits a real ImageResponse so the
// Satori/resvg WASM initialises — exactly the expensive work the full card
// render needs, but without any auth or DB round-trips.
async function renderWarmPixel() {
  const [icon, fonts] = await Promise.all([getIconDataUrl(), getFonts()])
  void icon
  return new ImageResponse(
    (
      <div
        style={{
          width: '64px',
          height: '64px',
          display: 'flex',
          backgroundColor: BG,
          color: ACCENT,
          fontFamily: 'Geist',
        }}
      >
        H
      </div>
    ),
    {
      width: 64,
      height: 64,
      fonts: fonts.length ? fonts : undefined,
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}

// The card visual, parameterised (kept separate from the GET data-gathering).
async function renderShareCard(d: CardData) {
  const [icon, fonts] = await Promise.all([getIconDataUrl(), getFonts()])
  const { dateLabel, name, tiles, streak, allDone, doneCount, totalChecks } = d
  const hasStreak = streak > 0

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1350px',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: BG,
          // Atmospheric accent glow behind the hero, fading to black, plus a
          // faint cool depth glow bottom-right.
          backgroundImage:
            'radial-gradient(120% 75% at 22% 16%, rgba(200,255,0,0.16), rgba(200,255,0,0) 55%), radial-gradient(90% 60% at 100% 100%, rgba(255,255,255,0.045), rgba(255,255,255,0) 60%)',
          color: FG,
          padding: '72px',
          fontFamily: 'Geist',
          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          {icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={icon}
              width={72}
              height={72}
              style={{ borderRadius: '18px', boxShadow: '0 0 24px rgba(200,255,0,0.22)' }}
              alt=""
            />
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
            marginTop: '60px',
            marginBottom: '16px',
          }}
        >
          {hasStreak ? (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Flame size={110} />
              <span
                style={{
                  fontSize: '170px',
                  fontWeight: 700,
                  fontFamily: 'Geist Mono',
                  lineHeight: 1,
                  marginLeft: '14px',
                  backgroundImage: 'linear-gradient(180deg, #f4ffb4, #c8ff00)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  textShadow: '0 0 44px rgba(200,255,0,0.45)',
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
                  marginTop: '64px',
                }}
              >
                day streak
              </span>
            </div>
          ) : (
            <span
              style={{
                fontSize: '92px',
                fontWeight: 700,
                lineHeight: 1.05,
                backgroundImage: 'linear-gradient(180deg, #f4ffb4, #c8ff00)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                textShadow: '0 0 40px rgba(200,255,0,0.4)',
              }}
            >
              Today&apos;s check-in
            </span>
          )}
          <span style={{ fontSize: '38px', color: MUTED, marginTop: '26px' }}>
            {allDone
              ? `${name ? name + ' is' : 'All'} all in for today — every check-in done.`
              : `${doneCount} of ${totalChecks} check-ins logged today.`}
          </span>
        </div>

        {/* Tiles grid */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            marginTop: '16px',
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
                height: '164px',
                margin: '0 18px 18px 0',
                padding: '26px 30px',
                borderRadius: '26px',
                border: t.done ? '1px solid rgba(200,255,0,0.55)' : '1px solid #2c2c2c',
                backgroundColor: SURFACE,
                // Glassy sheen (top highlight) + done tiles get an accent fill;
                // box-shadow adds lift + a beveled inset edge, accent glow when done.
                backgroundImage: t.done
                  ? 'linear-gradient(180deg, rgba(200,255,0,0.16), rgba(200,255,0,0.04))'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0))',
                boxShadow: t.done
                  ? '0 0 38px rgba(200,255,0,0.20), inset 0 1px 0 rgba(255,255,255,0.12)'
                  : '0 10px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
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
                {t.done && <Check size={28} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline' }}>
                <span
                  style={{
                    fontSize: '60px',
                    fontWeight: 700,
                    fontFamily: 'Geist Mono',
                    lineHeight: 1,
                  }}
                >
                  {t.value}
                </span>
                <span style={{ fontSize: '25px', color: MUTED, marginLeft: '14px' }}>{t.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: 'auto',
            width: '100%',
          }}
        >
          {/* Gradient hairline */}
          <div
            style={{
              height: '2px',
              width: '100%',
              backgroundImage:
                'linear-gradient(90deg, rgba(200,255,0,0), rgba(200,255,0,0.4), rgba(200,255,0,0))',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginTop: '30px',
              width: '100%',
            }}
          >
            <span style={{ fontSize: '28px', color: FG }}>Track your health, one tap at a time.</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      fonts: fonts.length ? fonts : undefined,
    },
  )
}
