import 'server-only'
import { createClient } from '@supabase/supabase-js'

/**
 * Service-role Supabase client — bypasses RLS. ONLY for trusted server-side
 * jobs with no user session (the reminders cron). Never import this into a
 * component or any code path reachable from the browser.
 *
 * Reads SUPABASE_SERVICE_ROLE_KEY (Supabase → Settings → API → service_role).
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL')
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
