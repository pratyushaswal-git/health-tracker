import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from './lib/supabase/session'

export async function middleware(request: NextRequest) {
  try {
    return await updateSession(request)
  } catch (e) {
    // TEMP DEBUG: Vercel returns the generic MIDDLEWARE_INVOCATION_FAILED
    // without surfacing the underlying error. Catch + render the real
    // message so we can see what's failing at runtime. Remove once fixed.
    const err = e instanceof Error ? e : new Error(String(e))
    console.error('[middleware] error:', err)
    return new NextResponse(
      JSON.stringify(
        {
          error: err.message,
          name: err.name,
          stack: err.stack?.split('\n').slice(0, 8) ?? null,
          path: request.nextUrl.pathname,
          hasUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
          hasAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
        },
        null,
        2,
      ),
      { status: 500, headers: { 'content-type': 'application/json' } },
    )
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
