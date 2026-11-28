import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// The service-role client bypasses row level security. These static checks pin
// down where it may be used, so a new import shows up as a failing test (and a
// deliberate review) instead of a silent hole in the RLS model.

const ROOT = join(__dirname, '..')
// Top-level folders that hold no app code (supabase/ is SQL; tests/ is this).
const SKIP = new Set(['node_modules', '.next', '.git', '.vercel', 'coverage', 'tests', 'supabase'])
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (dir === ROOT && SKIP.has(entry.name)) return []
    if (entry.name === 'node_modules') return []
    if (entry.isDirectory()) return sourceFiles(path)
    return CODE.test(entry.name) ? [relative(ROOT, path).split('\\').join('/')] : []
  })
}

const files = sourceFiles(ROOT)
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8')

// Any import, re-export, require() or import() of .../supabase/service.
const IMPORTS_SERVICE =
  /(?:from\s*|import\s*\(\s*|require\s*\(\s*|import\s+)['"][^'"]*supabase\/service(?:\.[jt]sx?)?['"]/

describe('the service-role Supabase client', () => {
  it('finds the source files (so the checks below are not vacuous)', () => {
    expect(files).toContain('lib/supabase/service.ts')
    expect(files).toContain('app/api/cron/reminders/route.ts')
    expect(files.length).toBeGreaterThan(20)
  })

  it('is imported only by the reminders cron route', () => {
    const importers = files.filter((f) => IMPORTS_SERVICE.test(read(f)))
    expect(importers).toEqual(['app/api/cron/reminders/route.ts'])
  })

  it('is marked server-only, so a client component that imports it fails the build', () => {
    expect(read('lib/supabase/service.ts')).toMatch(/^import ['"]server-only['"]/m)
  })

  it('is the only code that reads SUPABASE_SERVICE_ROLE_KEY', () => {
    const readers = files.filter((f) => read(f).includes('SUPABASE_SERVICE_ROLE_KEY'))
    expect(readers).toEqual(['lib/supabase/service.ts'])
  })

  it('never exposes the key to the browser through a NEXT_PUBLIC_ variable', () => {
    const leaks = files.filter((f) => /NEXT_PUBLIC_\w*SERVICE/.test(read(f)))
    expect(leaks).toEqual([])
  })
})

describe('the import pattern', () => {
  it.each([
    "import { createServiceClient } from '@/lib/supabase/service'",
    'import { createServiceClient } from "../../lib/supabase/service.ts"',
    "export { createServiceClient } from '@/lib/supabase/service'",
    "const m = await import('@/lib/supabase/service')",
    "const m = require('../supabase/service')",
  ])('catches %s', (line) => {
    expect(IMPORTS_SERVICE.test(line)).toBe(true)
  })

  it('ignores the other Supabase clients', () => {
    expect(IMPORTS_SERVICE.test("import { createClient } from '@/lib/supabase/server'")).toBe(false)
    expect(IMPORTS_SERVICE.test("import { createClient } from '@/lib/supabase/session'")).toBe(false)
  })
})
