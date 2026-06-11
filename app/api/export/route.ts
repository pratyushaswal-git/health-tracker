import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Export every row of the signed-in user's data as a single JSON download.
 * Uses the user's own session (RLS scopes each query to their rows), so no
 * service-role key is involved. Push subscriptions are intentionally excluded
 * (they contain device keys, not health data).
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return new Response(JSON.stringify({ error: 'Not authenticated' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const limit = rateLimit(`export:${user.id}`)
  if (!limit.ok) {
    return new Response(JSON.stringify({ error: 'Too many requests' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': String(limit.retryAfter) },
    })
  }

  const userTables = [
    'water_logs',
    'meals',
    'workouts',
    'sleep_logs',
    'weight_logs',
    'measurements',
    'energy_logs',
    'meditation_logs',
    'supplement_definitions',
    'supplement_logs',
  ] as const

  const [profileRes, customFoodsRes, ...tableResults] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('foods').select('*').eq('created_by', user.id),
    ...userTables.map((t) => supabase.from(t).select('*').eq('user_id', user.id)),
  ])

  const data: Record<string, unknown> = {}
  userTables.forEach((t, i) => {
    data[t] = tableResults[i].data ?? []
  })

  const payload = {
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email },
    profile: profileRes.data ?? null,
    custom_foods: customFoodsRes.data ?? [],
    ...data,
  }

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="healthtracker-export-${todayIST()}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
