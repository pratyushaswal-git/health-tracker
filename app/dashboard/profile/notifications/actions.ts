'use server'

import { createClient } from '@/lib/supabase/server'

type Result = { ok: boolean; error?: string }

/** Upsert a push subscription for the signed-in user (keyed by endpoint). */
export async function saveSubscription(sub: {
  endpoint: string
  p256dh: string
  auth: string
}): Promise<Result> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('push_subscriptions')
    .upsert(
      { user_id: user.id, endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
      { onConflict: 'endpoint' },
    )
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

/** Remove a subscription (on disable / unsubscribe). */
export async function removeSubscription(endpoint: string): Promise<Result> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('push_subscriptions')
    .delete()
    .eq('endpoint', endpoint)
    .eq('user_id', user.id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}
