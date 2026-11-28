import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

// The route runs server-side only; `server-only` throws outside a React Server
// Components build, so stub it. The service-role client and web push are
// stubbed too: these tests must never reach a database or a push service.
const { createServiceClient, sendPush } = vi.hoisted(() => ({
  createServiceClient: vi.fn(),
  sendPush: vi.fn(),
}))
vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient }))
vi.mock('@/lib/push/web-push', () => ({ sendPush }))

import { GET } from '@/app/api/cron/reminders/route'

const SECRET = 'test-cron-secret-0123456789abcdef'
const URL = 'http://localhost/api/cron/reminders'

function call(authorization?: string) {
  const headers = new Headers()
  if (authorization !== undefined) headers.set('authorization', authorization)
  return GET(new NextRequest(URL, { headers }))
}

/** A stand-in Supabase client whose every query returns no rows. */
function emptyClient() {
  const result = { data: [], error: null }
  const query = {
    eq: () => Promise.resolve(result),
    in: () => Promise.resolve(result),
    then: (ok: (v: typeof result) => unknown, fail?: (e: unknown) => unknown) =>
      Promise.resolve(result).then(ok, fail),
  }
  return { from: () => ({ select: () => query, delete: () => query }) }
}

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', SECRET)
  createServiceClient.mockReset().mockImplementation(emptyClient)
  sendPush.mockReset()
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('GET /api/cron/reminders: the CRON_SECRET check', () => {
  it.each([
    ['no Authorization header', undefined],
    ['an empty header', ''],
    ['a wrong secret', 'Bearer not-the-secret'],
    ['a wrong secret of the same length', `Bearer ${'x'.repeat(SECRET.length)}`],
    ['the secret without "Bearer "', SECRET],
    ['a lowercase "bearer" scheme', `bearer ${SECRET}`],
    ['the secret followed by more text', `Bearer ${SECRET}x`],
    ['a prefix of the secret', `Bearer ${SECRET.slice(0, -1)}`],
  ])('returns 401 and touches nothing with %s', async (_label, header) => {
    const res = await call(header)
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized' })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(sendPush).not.toHaveBeenCalled()
  })

  it('returns 401 for every request when CRON_SECRET is not set', async () => {
    vi.stubEnv('CRON_SECRET', '')
    for (const header of [undefined, 'Bearer ', 'Bearer undefined']) {
      const res = await call(header)
      expect(res.status).toBe(401)
    }
    expect(createServiceClient).not.toHaveBeenCalled()
  })

  // Positive control: the right secret gets through, so the 401s above come
  // from the secret check and not from the route failing some other way.
  it('runs with the right secret', async () => {
    const res = await call(`Bearer ${SECRET}`)
    expect(res.status).toBe(200)
    expect(createServiceClient).toHaveBeenCalledTimes(1)
    expect(await res.json()).toMatchObject({ sent: 0, reason: 'no subscriptions' })
  })
})
