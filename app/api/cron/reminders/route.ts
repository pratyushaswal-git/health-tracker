import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { createServiceClient } from '@/lib/supabase/service'
import { sendPush, type PushPayload } from '@/lib/push/web-push'
import { todayIST } from '@/lib/date'

/** Constant-time string compare — avoids leaking the secret via timing. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ab.length !== bb.length) return false
  return timingSafeEqual(ab, bb)
}

// web-push needs Node crypto — not the edge runtime. Always run fresh.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Daily reminders sender. Invoked by Vercel Cron (which injects
 * `Authorization: Bearer ${CRON_SECRET}` automatically when CRON_SECRET is set)
 * or manually with the same header.
 *
 * Logic: build today's per-user completion across the 6 core check-ins with a
 * fixed number of whole-table queries (not per-user), then push a gentle nudge
 * to every subscription of users who haven't finished. Users already "all-in"
 * for the day are skipped so we never nag someone who's done.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization') ?? ''
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()
  const today = todayIST()

  const [
    subsRes,
    profilesRes,
    waterRes,
    mealsRes,
    workoutsRes,
    sleepsRes,
    energyRes,
    meditationRes,
  ] = await Promise.all([
    supabase.from('push_subscriptions').select('user_id, endpoint, p256dh, auth'),
    supabase.from('profiles').select('id, daily_water_glasses_target'),
    supabase.from('water_logs').select('user_id, glasses_count').eq('date', today),
    supabase.from('meals').select('user_id').eq('date', today),
    supabase.from('workouts').select('user_id').eq('date', today),
    supabase.from('sleep_logs').select('user_id, hours').eq('date', today),
    supabase.from('energy_logs').select('user_id').eq('date', today),
    supabase.from('meditation_logs').select('user_id, minutes').eq('date', today),
  ])

  const subs = subsRes.data ?? []
  if (subs.length === 0) {
    return NextResponse.json({ sent: 0, skipped: 0, removed: 0, reason: 'no subscriptions' })
  }

  // Per-user completion sets for today.
  const waterTarget = new Map<string, number>()
  ;(profilesRes.data ?? []).forEach((p) =>
    waterTarget.set(p.id, p.daily_water_glasses_target ?? 16),
  )

  const waterOk = new Set(
    (waterRes.data ?? [])
      .filter((r) => r.glasses_count >= (waterTarget.get(r.user_id) ?? 16))
      .map((r) => r.user_id),
  )
  const mealOk = new Set((mealsRes.data ?? []).map((r) => r.user_id))
  const workoutOk = new Set((workoutsRes.data ?? []).map((r) => r.user_id))
  const sleepOk = new Set((sleepsRes.data ?? []).filter((r) => Number(r.hours) > 0).map((r) => r.user_id))
  const energyOk = new Set((energyRes.data ?? []).map((r) => r.user_id))
  const meditationOk = new Set(
    (meditationRes.data ?? []).filter((r) => Number(r.minutes) > 0).map((r) => r.user_id),
  )

  function doneCount(userId: string): number {
    return (
      (waterOk.has(userId) ? 1 : 0) +
      (mealOk.has(userId) ? 1 : 0) +
      (workoutOk.has(userId) ? 1 : 0) +
      (sleepOk.has(userId) ? 1 : 0) +
      (energyOk.has(userId) ? 1 : 0) +
      (meditationOk.has(userId) ? 1 : 0)
    )
  }

  let sent = 0
  let skipped = 0
  const deadEndpoints: string[] = []

  await Promise.all(
    subs.map(async (sub) => {
      const done = doneCount(sub.user_id)
      if (done >= 6) {
        skipped++
        return
      }
      const remaining = 6 - done
      const payload: PushPayload = {
        title: 'Health Tracker',
        body:
          done === 0
            ? 'Haven’t logged anything yet today — tap to start your check-in.'
            : `${remaining} check-in${remaining === 1 ? '' : 's'} left today. Finish strong 💪`,
        url: '/dashboard',
        tag: 'daily-reminder',
      }
      const res = await sendPush(
        { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
        payload,
      )
      if (res.ok) sent++
      else if (res.gone) deadEndpoints.push(sub.endpoint)
    }),
  )

  // Prune expired/unsubscribed endpoints so we don't keep retrying them.
  if (deadEndpoints.length > 0) {
    await supabase.from('push_subscriptions').delete().in('endpoint', deadEndpoints)
  }

  return NextResponse.json({ sent, skipped, removed: deadEndpoints.length })
}
