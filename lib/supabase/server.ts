import { cache } from 'react'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Wrapped with React cache() so that within a single request render,
// every component / action that calls createClient() gets the SAME
// Supabase client instance. Without this, the dashboard creates 9
// separate clients (one per card), each parsing cookies independently.
export const createClient = cache(async () => {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Called from a Server Component — middleware handles refresh.
          }
        },
      },
    },
  )
})

// Wrapped with React cache() so layout + page + every card that needs the
// authenticated user share ONE getUser() call per request render, rather than
// each paying a round-trip to the auth server.
export const getUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})
