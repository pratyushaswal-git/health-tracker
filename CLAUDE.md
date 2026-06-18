# Health Tracker — Project Context

## What this is
A multi-user health & fitness tracking PWA. Users sign up, complete a short onboarding wizard (BMR/TDEE calculator sets their personal calorie, macro, and water targets), and then log daily health data across 8 trackers: water, meals, workout, sleep, weight, body measurements, energy, and meditation. The dashboard shows today's progress at a glance. Analytics provide weekly/monthly trend charts. The app is mobile-first, installable via "Add to Home Screen" (iOS + Android), and works offline via a service worker.

---

## Tech stack (locked-in)
- **Framework**: Next.js 14+ with App Router, TypeScript
- **Styling**: Tailwind CSS, dark theme, Nike/Whoop fitness app aesthetic (bold, minimal, monospace numbers)
- **Database + Auth**: Supabase (free tier)
- **Deployment**: Vercel (free tier)
- **Source control**: GitHub (private repo)
- **Charting**: Recharts (preferred) or Chart.js
- **Icons**: lucide-react
- **Food data API**: USDA FoodData Central (free, includes Indian foods reasonably well)
- **Package manager**: npm (not yarn or pnpm)

---

## Database schema

### `profiles`
- id (uuid, FK to auth.users)
- name, daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_water_glasses_target
- height_cm, weight_kg_starting, goal_weight_kg
- setup_complete, age, sex, activity_level, fitness_goal

### `water_logs`
- id, user_id, date (date), glasses_count (int), total_ml (computed: glasses × 250)

### `foods` (custom food library)
- id, name, brand (nullable), serving_size_g, serving_description (e.g. "1 scoop", "1 paratha")
- calories, protein_g, carbs_g, fat_g, fiber_g
- category, notes
- is_custom (bool), created_by (FK to profiles, nullable for global foods)

### `meals`
- id, user_id, food_id (FK), date, time (timestamp), meal_type (enum: breakfast/lunch/dinner/snack/supplement)
- serving_multiplier (numeric, e.g. 1.5 = 1.5 servings)
- calories, protein_g, carbs_g, fat_g, fiber_g (denormalised — calculated at insert)

### `workouts`
- id, user_id, date, type (enum: strength/yoga/cardio/hiit/walk-run/mobility/striking/rest)
- duration_mins, notes

### `sleep_logs`
- id, user_id, date, hours (numeric), quality (enum: deep/good/okay/broken)

### `weight_logs`
- id, user_id, date, weight_kg

### `measurements`
- id, user_id, date, waist_cm, chest_cm, arms_cm

### `energy_logs`
- id, user_id, date, level (enum: high/medium/low)

### `meditation_logs`
- id, user_id, date, minutes

### `daily_summaries` (database VIEW, not a table)
- date, calories_total, protein_total, carbs_total, fat_total, fiber_total
- water_ml, water_goal_hit (bool), workout_done (bool), sleep_hours, weight_kg

---

## Core features (priority order)

1. **Auth** — Supabase Auth, email + password, multi-user; each user's data is isolated via Row Level Security
2. **Onboarding wizard** — 5-step flow on first login: collects stats, calculates BMR/TDEE, sets personal daily targets
3. **Home dashboard** — Today at a glance: water progress, calories + macro bars, workout status, sleep, weight, energy, meditation; per-card Suspense streaming so fast cards appear first
4. **Water tracker** — 16 tap-to-add glass icons, debounced saves, resets at midnight, history view
5. **Meal logging** — Search foods (USDA API + custom foods table), pick serving size, autofills macros + micros
6. **Workout logging** — Type, duration, notes, quick log
7. **Sleep + weight + measurements** — Quick daily logs
8. **Analytics** — Weekly summaries, weight trend, calorie trend, workout consistency charts (Recharts, dynamically imported)
9. **PWA** — Manifest, service worker, "Add to Home Screen" on iOS/Android, offline caching

---

## Design principles

- **Mobile-first always**. Assume thumbs, not mouse. Big tap targets (min 44×44px).
- **Dark theme by default** (#0a0a0a background, #c8ff00 accent, #f0f0f0 text).
- **Minimal formatting in UI**. Numbers in monospace font (DM Mono or similar).
- **Logging should be 1–3 taps max**. If it takes more, redesign.
- **Keep it lean**. No over-engineering. RLS handles multi-user data isolation.
- **Animations subtle**. Brief transitions, no flashy stuff.
- **Empty states matter**. First-time experience should guide, not confuse.

## Coding conventions

- Use TypeScript strictly. No `any` unless truly necessary.
- Server components by default; use `'use client'` only when needed (interactivity, hooks).
- API routes in `app/api/*/route.ts`.
- Database queries via Supabase client, with proper error handling.
- Comment non-obvious code so future readers can understand.
- Keep files under ~300 lines where reasonable. Extract components.

## What NOT to do

- Don't build native iOS/Android apps. PWA only.
- Don't add features that haven't been asked for. Ship the basics first.
- Don't use any paid services beyond what's necessary. Free tier only.
- Don't push to git or deploy without explicit approval.

---

## Working style

- Prefer click-by-click instructions for anything that needs to be done in external dashboards (Supabase, Vercel, etc.).
- Always ask before destructive actions or anything costing money.
- Show what you're about to do before running it.
- One major feature per session is enough.
- Plan before coding when something is non-trivial.

---

## Session log

### Session 1 — 2026-05-01
- [x] Next.js 16 (App Router) + TypeScript + Tailwind v4 scaffold
- [x] Installed @supabase/supabase-js, @supabase/ssr, lucide-react, recharts
- [x] Supabase project `health-tracker-app` created; URL + publishable key in `.env.local`
- [x] SQL migration `0001_initial_schema.sql` applied: 8 tables + `daily_summaries` view + RLS policies + auto profile-creation trigger on signup
- [x] Auth (email/password) via `@supabase/ssr`: browser client, server client, `proxy.ts` for session refresh + route protection
- [x] Login + signup pages with server actions
- [x] Protected `/dashboard` skeleton (6-card grid with dark theme — #0a0a0a / #c8ff00 / #f0f0f0)
- [x] Verified end-to-end locally: signup → profile row auto-created → dashboard greets by name
- [x] git init + initial commit + pushed to https://github.com/pratyushaswal-git/health-tracker (private)
- [~] **Vercel deploy partially blocked** — build succeeds but live URLs return 404. Suspected Next.js 16.2.4 + `proxy.ts` not yet supported by Vercel's runtime. **Deferred** until features stabilise.

### Session 2 — 2026-05-01 (paused, resuming next session)
- [x] Water tracker — `/dashboard/water` with 16-tap glass grid, optimistic updates, single-tap precision (tap glass #N to set count = N)
- [x] Server-side IST date helper (`lib/date.ts`) so day boundaries match user's wall clock
- [x] Dashboard cards wired to real data (water, calories, workout, sleep, weight) and made into Links to per-tracker pages
- [x] Foods seed migration `0002_seed_foods.sql` applied to Supabase — 15 rows
- [x] Meal logging — `/dashboard/meals` with totals, macro bars, add-meal form (food dropdown + servings + meal_type), delete
- [x] Project README written with click-by-click setup, structure, troubleshooting
- [ ] USDA FoodData Central integration (deferred — using seeded list for now)
- [ ] Workout / sleep / weight / measurements logging UIs (dashboard cards link to placeholders that 404 right now)

### Session 3 — 2026-05-02
**Trackers built:**
- [x] Workout logging — `/dashboard/workout`: type select, duration, notes; auto-reset after submit; 7-day active streak
- [x] Sleep logging — `/dashboard/sleep`: hours + 4-quality radio; 7-day avg
- [x] Weight logging — `/dashboard/weight`: kg input, Recharts line chart (60d) with goal reference, history with delta per row
- [x] Measurements — `/dashboard/measurements`: waist/chest/arms (all optional)
- [x] Bigger back button (shared `<TrackerHeader>` component) applied to all tracker pages
- [x] Success toast (`<SavedToast>`) on every "log" action; auto-clears after 2.5s
- [x] Energy log — `/dashboard/energy`: 3-button picker (high/med/low), once per day, 14-day history
- [x] Meditation — `/dashboard/meditation`: in-app circular timer (3/5/10/15/20 preset), auto-logs on completion w/ chime, manual fallback log
- [x] Searchable food picker on `/dashboard/meals` — typeahead filter on name + brand, top-8 results
- [x] Migration `0003_energy_meditation.sql` — 2 new tables (`energy_logs`, `meditation_logs`) + RLS

### Session 3 — wrapped 2026-05-02

### Session 4 — 2026-05-03
**Bug fix + Analytics + Navigation:**
- [x] Measurements history edit — self-contained client form with date picker, controlled prefill, delete button
- [x] Analytics page — `/dashboard/analytics`: range selector (7d/30d/90d), stats grid, Recharts weight/calories/sleep charts, workout consistency grid, on-target scores
- [x] Bottom nav (`<BottomNav>`) in dashboard layout — Home / Analytics / Profile tabs, iOS safe-area handled
- [x] `/dashboard/profile`: name, height, weight, all daily targets; sign-out at bottom

### Session 4 — wrapped 2026-05-03

### Session 5 — 2026-05-04
- [x] Styled delete confirmation dialog (`<DeleteConfirm>`) — replaces browser `confirm()` everywhere
- [x] Weight tracker: in-form date picker, controlled prefill, history view-only with per-row delete
- [x] Visual completion state on dashboard cards (filled icon, accent tint when "logged today")
- [x] Water tracker: celebration banner + chime when daily target is crossed
- [x] `RUNBOOK.md` — daily ops cheat sheet

### Session 5 — wrapped 2026-05-04

### Session 6 — 2026-05-05
- [x] Over-target indicator — CALORIES card and macro bars turn red + "OVER TARGET" badge when total > target
- [x] Workout card shows total mins + session count for the day
- [x] Fibre + micronutrients (iron, calcium, B12, zinc) — migration `0004_add_micros.sql`, denormalised onto meals, macro/micro bars on meals page, editable targets on profile
- [x] Food library import — migration `0005_seed_foods_from_notion.sql`: 80 foods across 10 categories; `category` + `notes` columns added to `foods`

### Session 6 — wrapped 2026-05-05

### Session 7 — 2026-05-06
**Vercel deploy fixed:**
- Renamed helper to `lib/supabase/session.ts` to resolve edge bundler name collision with root `middleware.ts`
- Re-imported Vercel project from scratch to clear stale middleware config. Live URL: **https://health-tracker-six-gilt.vercel.app**

**PWA shipped:**
- `app/manifest.ts`, `app/icon.tsx` (192×192), `app/apple-icon.tsx` (180×180)
- Installable on iOS (Safari → Share → Add to Home Screen) and Android (Chrome install prompt)

### Session 7 — wrapped 2026-05-06

### Session 8 — 2026-05-07
**Meals page — three new features:**
- [x] UI to add custom foods — inline panel with Manual and USDA tabs; saved as `is_custom=true` scoped to the user via RLS
- [x] Category filter chips — horizontal scrollable row above food search
- [x] USDA FoodData Central search — server action calls FDC API, maps nutrients, imports as reusable custom food
- `USDA_API_KEY` added to `.env.local` (server-only, no `NEXT_PUBLIC_` prefix)

### Session 8 — wrapped 2026-05-07

### Session 9 — 2026-05-07
**Loading states — eliminated 3–5s blank-screen waits on navigation:**
- [x] `loading.tsx` skeletons for all 11 dashboard routes
- [x] Navigation progress bar (`NavProgress`) — thin accent bar animates on every link tap
- [x] Spinner on all form submit buttons via `useFormStatus`
- [x] Auth forms (`LoginForm` / `SignupForm`) extracted to client components with loading states
- [x] Tap feedback (`active:scale-95`) on dashboard cards and back button

### Session 9 — wrapped 2026-05-07

### Session 10 — 2026-05-07
- [x] Water tracker — debounced saves (600ms), instant tap response, `committedCount` rollback on failure
- [x] Sign-out confirmation dialog (`<SignOutButton>`)
- [x] Service worker (`public/sw.js`) — cache-first for static assets, stale-while-revalidate for images, network-first for navigation, network-only for Supabase/API
- [x] `supabase/seed-data/food_library.csv` committed

### Session 10 — wrapped 2026-05-07

### Session 11 — 2026-05-07
- [x] Onboarding wizard — `/onboarding`: 5-step flow (About You → Body Stats → Goal → Activity → Confirm). Calculates BMR (Mifflin-St Jeor), TDEE, and sets all daily targets. Sets `setup_complete = true`, redirects to dashboard.
- [x] `lib/calculations.ts` — shared `calculate()` + `bmiCategory()` helpers used by onboarding and profile
- [x] Goal recalculator on profile page — collapsible section, pre-filled from saved values, re-runs calculation on submit
- [x] Clear all data (Danger Zone) — deletes all tracker rows for the signed-in user; profile and custom foods untouched
- [x] Migration `0006_onboarding.sql` — adds `setup_complete`, `age`, `sex`, `activity_level`, `fitness_goal` to `profiles`

### Session 11 — wrapped 2026-05-07

### Session 12 — 2026-05-07
**Performance optimisations — no new features, pure code changes.**

Reviewed a performance doc against the actual codebase. Key finding: `Promise.all` parallel fetching (#1 in the doc) was already in place on all pages. Implemented the remaining high-value changes:

- [x] **Per-card Suspense streaming** (`app/dashboard/page.tsx` + new `_components/dashboard-cards.tsx`) — Dashboard now renders the header immediately after the profile query (~50ms), then streams each of the 8 cards in independently as their individual Supabase queries complete. Fast cards (water, energy) appear ~100ms before slow ones (calories join). Total data time is unchanged; perceived load is much faster.
- [x] **Dynamic import Recharts** (`app/dashboard/analytics/page.tsx`) — Recharts (~150KB JS) moved to a lazy chunk loaded only when `/analytics` is visited. All other pages are lighter. Charts show a pulse skeleton while the chunk loads.
- [x] **`getFoods()` helper with React `cache()`** (`app/dashboard/meals/foods-actions.ts`) — Extracted the foods library fetch into a shared cached function. Deduplicates the Supabase call within a single render; sets the foundation for further caching if a service role key is added later.
- [x] **Middleware matcher** (`middleware.ts`) — Added `icon`, `apple-icon`, `manifest`, `sw.js` to the existing matcher exclusion list so the auth middleware no longer runs on PWA assets.
- [x] **Service worker shell pre-cache** (`public/sw.js`) — Extended the install-time pre-cache list from 3 URLs to include `/dashboard/water`, `/dashboard/meals`, `/dashboard/workout`, `/dashboard/sleep`, `/dashboard/weight`.

- [x] **Turbopack build fix** (`app/dashboard/analytics/charts-dynamic.tsx`) — Moved `next/dynamic` chart wrappers out of the server component into a dedicated `'use client'` file. Turbopack doesn't support `next/dynamic` with a `loading` reference at the module level of a server component; the fix keeps identical lazy-loading behaviour.
- [x] **`optimizePackageImports` for lucide-react** (`next.config.ts`) — Ensures only the ~10 icons actually used are bundled, not all ~500 shipped by the package. Also added `poweredByHeader: false`.
- [x] **Compound DB indexes** (`supabase/migrations/0007_indexes.sql`, applied) — `(user_id, date)` indexes on all 8 tracker tables. Every tracker query filters by exactly these two columns; indexes future-proof query speed as data accumulates.
- [x] **CLAUDE.md cleanup** — Removed personal details, updated app description to multi-user framing.

### Session 12 — wrapped 2026-05-07

### Session 13 — 2026-05-08
**Supplements/pills tracker — new tracker + dashboard layout tweak.**

- [x] **Supplements tracker** — `/dashboard/supplements`: daily checklist of pills, tap-to-toggle with optimistic updates, inline add-supplement form (name + dosage), soft-delete (archive) per pill
- [x] **`supplement_definitions` table** — user's personal pill list (name, dosage, notes, is_active); RLS + index (`migration 0008_supplements.sql`, applied)
- [x] **`supplement_logs` table** — one row per pill per day when taken; `UNIQUE(user_id, supplement_id, date)` prevents double-logs; RLS + `(user_id, date)` index
- [x] **`SupplementsCard`** on dashboard — shows "X / Y taken" with progress bar; green complete state when all taken; links to tracker page
- [x] **Full-width Water card** — Water card now spans both columns (`col-span-2`) on the dashboard; remaining 9 cards pair evenly into 4 rows of 2

### Session 13 — wrapped 2026-05-08

### Session 14 — 2026-05-14
**Performance: infra tuning + Tier 1 optimistic UI across all tracker forms.**

Infra/build wins:
- [x] **Vercel region → `bom1`** (`vercel.json`) — was `iad1` (Washington DC), Supabase is in `ap-south-1` (Mumbai). Cuts ~150ms per query by co-locating functions with the DB. Biggest single win.
- [x] **`createClient()` wrapped in React `cache()`** (`lib/supabase/server.ts`) — 8+ dashboard card components now share one Supabase client per render instead of each calling `await cookies()` and constructing a fresh client. ~50–100ms saved per dashboard render.
- [x] **Preconnect + dns-prefetch to Supabase** (`app/layout.tsx`) — saves the TLS handshake on the first Supabase request of a cold load.
- [x] **`compiler.removeConsole` in production** (`next.config.ts`) — strips `console.*` from prod bundles.
- [x] **Service worker bumped to v2** (`public/sw.js`) — flushes stale caches. Navigation strategy intentionally kept as network-first: stale-while-revalidate would risk briefly showing User A's cached dashboard HTML to User B after a sign-out/sign-in swap. Comment in the SW file documents the decision for future readers.

Tier 1 — optimistic UI on every tracker form (zero perceived save latency):
- [x] **Energy** (`energy-form.tsx`) — `useOptimistic` on current level; tapped pill highlights instantly.
- [x] **Sleep** (`sleep-form.tsx`) — `useOptimistic` on hours + quality; heading flips Log→Update instantly.
- [x] **Weight** (`weight-form.tsx`) — `useOptimistic` on history; entry slots into the list immediately, heading flips Log→Update without waiting for the server.
- [x] **Measurements** (`measurements-form.tsx`) — same pattern as weight.
- [x] **Meditation manual log** (`manual-log-form.tsx`) — `formRef.reset()` before awaiting the server (FormData is already captured), so the input clears instantly.
- [x] **Workout** (`workout-form.tsx`) — same `formRef.reset()` pattern; replaced the previous `useEffect`-on-`state.ok` reset.

Deferred for a future session:
- Optimistic *list inserts* for meals + workout history (needs lifting today's list from the server page into a client wrapper).
- Eliminating the double `getUser()` (middleware + page) via `getSession()` in page components.
- SW stale-while-revalidate for navigations, paired with cache invalidation on sign-out.

### Session 14 — wrapped 2026-05-14

### Session 15 — 2026-05-17
**Branding pass — real icon + logo (Task 1 of a 7-task batch).**

- [x] **App icons** — replaced dynamic `app/icon.tsx` + `app/apple-icon.tsx` with static PNGs sourced from user-provided `public/HealthTrackerIcon.png`. Resized via `sharp`: `app/icon.png` (512×512), `app/apple-icon.png` (180×180), `app/favicon.ico` regenerated (32×32). Original `public/HealthTrackerIcon.png` and `public/HealthTrackerLogo.png` also down-sized (was ~2.6MB / ~3.7MB).
- [x] **Manifest** — `app/manifest.ts` icon refs updated to `/icon.png` (512) and `/apple-icon.png` (180).
- [x] **Wordmark on auth pages** — `HealthTrackerLogo.png` shown above the form on `/login` and `/signup`.
- [x] **Icon on dashboard header** — small 48×48 "H" tile next to the "Hey, [name]." greeting.

**Plan for remaining tasks** (one per session, push + log between each):
- Task 2 — remove "More trackers coming soon" footer text
- Task 4 — move Weight + Body cards off dashboard, into Analytics
- Task 3 — analytics lazy-load (button-triggered fetch + range refetch)
- Task 5 — celebration banner when all daily check-ins complete
- Task 7 — split Profile into sub-pages (account / targets / body / goals / danger)
- Task 6 — offline-first via IndexedDB queue + sync (largest)

Plan file at `~/.claude/plans/add-the-following-changes-vectorized-wave.md`.

### Session 15 — wrapped 2026-05-17

### Session 16 — 2026-05-18
**Knocked out Tasks 2–5 + Task 7 in one batch. Task 6 (offline) deferred to its own session.**

Dashboard / Analytics:
- [x] **Task 2** — removed "More trackers coming soon" footer line.
- [x] **Task 4** — `WeightCard` + `BodyCard` deleted from dashboard. Dashboard is now Water (full-width) + 6 daily cards (Calories / Workout / Sleep / Energy / Meditation / Supplements).
- [x] **Task 3** — `/dashboard/analytics` lazy-loads via `?load=1`. Default visit renders shell + quick-log tiles + a "Load analytics" CTA. Once loaded, the range selector preserves `load=1` so switching ranges refetches automatically.
- [x] **Quick-log tiles always visible** — "Log weight" + "Log measurements" appear above the load CTA (and above the Weight chart once loaded). Two cheap latest-row queries run on every visit; the heavy chart `Promise.all` still waits for the user.
- [x] **Back button on weight/measurements** — `<TrackerHeader>` now takes optional `backHref` + `backLabel`. Both tracker pages return to `/dashboard/analytics`.
- [x] **Task 5** — new `<CelebrationBanner>` server component. Single `Promise.all` of 8 cheap exists/count queries. Renders "🔥 All in for today." below the cards grid when every daily check-in is complete (water target hit, ≥1 meal, workout, sleep, energy, meditation, supplements all taken — supplements skipped if user has none).

Profile:
- [x] **Task 7** — `/dashboard/profile` is now a 5-row menu (Account / Daily targets / Body stats / Recalculate goals / Danger zone) with Sign-out at the bottom. Each row links to a dedicated sub-page.
- [x] **Sub-pages:** `/profile/account`, `/profile/targets`, `/profile/body`, `/profile/goals`, `/profile/danger` — each renders one focused form with a back button to `/profile`.
- [x] **Split `updateProfile` action** → `updateAccount`, `updateTargets`, `updateBody`. Each updates only its columns, so a sub-form can't clobber columns it doesn't display.
- [x] **`RecalculateSection`** gained `alwaysOpen` prop; the standalone `/profile/goals` page renders it expanded with no toggle header.
- [x] **Shared form primitives** extracted to `_form-ui.tsx` (Card / Field / NumberInput / SubmitButton).
- [x] **Deleted** the old monolithic `profile-form.tsx`.

Polish:
- [x] **PWA splash icon background** — regenerated `app/icon.png` / `app/apple-icon.png` / `app/favicon.ico` / `public/HealthTrackerIcon.png`. The icon's outer dark-grey ring (`#191A1A`) was remapped to `#0a0a0a` (only neutral-grey pixels, leaving the green H glow untouched). PWA splash now blends seamlessly into the app background.
- [x] **"Load analytics" card spacing** — switched from Tailwind `p-8 space-y-4` (which rendered too tight in v4) to explicit inline `style={{ padding: '2rem 1.5rem', marginTop: '1.25rem' }}` for reliable spacing.

Deferred:
- Task 6 — offline-first via IndexedDB queue + sync. Next session.

### Session 16 — wrapped 2026-05-18

### Session 17 — 2026-05-18
**Pre-offline polish — auth logo bg + perf cuts.**

- [x] **Wordmark logo bg remap** — `public/HealthTrackerLogo.png` regenerated. Every dim near-black pixel (`max(R,G,B) < 35` and not bright green) clamped to `#0a0a0a`. Corners now exact `(10,10,10)`. Green H glow untouched. `/login` and `/signup` logo now blends seamlessly into the page bg, same fix philosophy as the app icon last session.
- [x] **Analytics shell — zero queries.** Removed the two unconditional `latest weight` + `latest measurement` queries from `app/dashboard/analytics/page.tsx`. `QuickLogTiles` is now pure navigation; `LogTile` simplified to icon + label + "Tap to log" + chevron (props `value` / `sub` dropped). Unloaded analytics shell now runs **0** Supabase queries beyond auth.
- [x] **Sleep detail page — today only.** `app/dashboard/sleep/page.tsx`: removed 7-day `recent` query, the `avg` subtitle, and the entire "Last 7 days" section. Single query (today's entry); page is header + form. Trends live on `/dashboard/analytics`.
- [x] **Energy detail page — today only.** `app/dashboard/energy/page.tsx`: removed 14-day history query and "Last 14 days" section. Same shape — single query, header + form.

Net query reduction per page:
- `/dashboard/analytics` (no `?load=1`): **2 → 0**
- `/dashboard/sleep`: **2 → 1**
- `/dashboard/energy`: **2 → 1**

Deferred (next session):
- Task 6 — offline-first via IndexedDB queue + sync.

### Session 17 — wrapped 2026-05-18

### Session 18 — 2026-05-18
**Task 6 — offline-first via IndexedDB queue + sync.**

New module `lib/offline/`:
- [x] **`db.ts`** — `idb`-typed store. Two object stores: `pending_mutations` (queued writes) and `meta` (key/value, tracks the `user_id` the cache belongs to).
- [x] **`queue.ts`** — `enqueueWrite()`, `drain()` (adds `user_id` from current auth at flush time so a cache from a prior session can't write to a new user's data; wipes if the cached user_id no longer matches), `isOnline()`, `pending()` count.
- [x] **`sync.tsx`** — `<SyncManager>` floating pill rendered once via dashboard layout. Drains on mount + on `online` event; manual click also drains; shows `Offline · N pending` / `N pending` / `Synced` toast. Calls `router.refresh()` after a successful flush so server components rehydrate.
- [x] **`actions.ts`** — `runWithOfflineFallback()` wrapper used by every `useActionState` form. If `navigator.onLine === false` OR the server call throws, the equivalent mutation is enqueued locally and the form returns an ok state.

Tracker forms wrapped (offline writes queue locally and sync on reconnect):
- [x] Water — debounced upsert; on failure queues instead of rolling back.
- [x] Workout — insert (one row per session).
- [x] Sleep — upsert by `(user_id, date)`.
- [x] Energy — upsert.
- [x] Meditation manual + timer auto-log — insert.
- [x] Weight — upsert by date (allows backdating).
- [x] Measurements — upsert by date.
- [x] Supplements toggle ON — upsert into `supplement_logs`. Toggle OFF still requires online (deletes are out of v1 scope per plan).

Deferred / online-only (per "single-row inserts" scope guard):
- Meals add (needs server-side nutrient enrichment from `foods` table)
- All deletes (workouts, meditation, weight, measurements, meals)
- Supplements archive, add-new
- Profile edits, custom-food add

Infra:
- [x] **Service worker → v4** (`public/sw.js`). Pre-cache list extended to every dashboard sub-route. Install switched to per-URL `fetch → cache.put` with failures swallowed, so one missing route doesn't break the install. Offline fallback chain: exact → `/dashboard` → `/` → bare styled "Offline" HTML.
- [x] **SW registration gated on prod** (`app/layout.tsx`). `next dev` streams RSC payloads for navigation; caching those left the user with unrenderable pages offline. Dev now actively unregisters any prior SW + clears its caches on load — so devs hit by a buggy SW recover automatically. To test offline locally: `npm run build && npm start`.
- [x] **Sign-out cleanup** (`sign-out-button.tsx`). Before redirecting to `/login`, the click handler attempts a final `drain()`, then `wipeAll()` the IDB — prevents one user's queued data leaking into the next account on a shared device.

Verify (in `npm run build && npm start`):
- DevTools → Application → SW shows `sw.js` activated.
- Visit each tracker page once online (caches the HTML).
- Network → Offline → reload `/dashboard` → renders from cache.
- Tap a glass / log sleep / log energy → "Offline · N pending" pill appears; IDB → `healthtracker` → `pending_mutations` shows the row.
- Switch back online → pill drains, "Synced" toast, Supabase rows appear.

### Session 18 — wrapped 2026-05-18

### Session 19 — 2026-05-19
**Offline fix — RSC requests + chunk pre-caching (Session 18's offline support was broken on the live app).**

Root cause: the SW only handled full-document navigations (`mode: navigate`). Next.js App Router does in-app navigation by fetching **RSC payloads**, which are not `mode: navigate` — they fell through the SW unhandled and failed offline. Tapping any link/BottomNav → error. Plus route-specific JS chunks were never pre-cached, and `Vary` headers silently broke cache matching.

Service worker rewritten → **v5** (`public/sw.js`):
- [x] **RSC strategy** — detects RSC requests (`RSC: 1` header or `_rsc` query param); network-first, cached under a normalized key (strips volatile `_rsc`). Offline hit → instant client nav; offline miss → `Response.error()` so Next falls back to a hard navigation that `networkFirst` serves from cache.
- [x] **Chunk pre-caching at install** — `precacheShell()` now fetches each shell page's HTML *and* parses out every `/_next/static/*` JS/CSS URL, warming the static cache. Previously an offline visit to an un-prefetched route loaded HTML but couldn't fetch its JS.
- [x] **Hardened matching** — `ignoreVary` on all `cache.match` calls (RSC + page responses set `Vary: RSC, Next-Router-State-Tree, …`), `ignoreSearch` fallback, non-GET requests skipped, `cacheFirst` returns `Response.error()` instead of throwing on offline miss.
- [x] **Sign-out cache purge** (`sign-out-button.tsx`) — deletes `ht-pages-*` + `ht-rsc-*` caches on sign-out so a shared device can't show the previous user's rendered data. Static + image caches kept.

To get the fix on the live app: load online once (v5 installs + precaches), navigate around (warms RSC cache), then offline works. If an old SW is stuck: DevTools → Application → Service Workers → Unregister, reload online.

### Session 19 — wrapped 2026-05-19

### Session 20 — 2026-05-19
**Offline fix round 2 — pre-cache RSC payloads (Session 19 still left "only dashboard opens").**

Root cause of the remaining bug: v5's `precacheShell()` cached HTML but NOT the RSC payloads. In-app navigation needs an RSC payload; with the RSC cache empty, every offline in-app navigation hit `rscStrategy` → miss → `Response.error()` → the navigation silently aborted, stranding the user on whichever page loaded first (the dashboard).

- [x] **`precacheShell()` now caches three things per shell route** — the HTML document, the **RSC payload** (fetched with the `RSC: 1` header), and the `/_next/static/*` chunks. The RSC pre-cache is the fix.
- [x] **`rscKey()` accepts relative URLs** — added a base (`self.location.origin`) so `precacheShell` can key RSC entries the same way runtime RSC requests are looked up.
- [x] **`scripts/test-sw.mjs`** (`npm run test:sw`) — a mocked-SW behavioural test: stubs `caches`/`fetch`/`self`, loads the real `public/sw.js`, runs install against a fake server, then fires offline fetch events and asserts correct responses. 18 cases, all passing — covers HTML+RSC+chunk pre-cache coverage, offline full-page nav, **offline RSC nav** (the regression), `ignoreSearch` resolution, fallback chain, and stale-cache cleanup on activate.

`CACHE_VERSION` bumped `v5 → v6` — guarantees a clean slate (activate purges the partially-populated v5 caches) rather than reusing them. (Reminder for future sessions: bump `CACHE_VERSION` whenever `sw.js` logic changes.)

### Session 20 — wrapped 2026-05-19

### Session 21 — 2026-05-29
**Supabase region migration + polish roadmap kickoff (Session A — Reliability foundation).**

Infra:
- [x] **Supabase moved to `ap-south-1` (Mumbai)** — region is immutable, so migrated to a fresh project (`ohjoufebiuxdgsczquuf`); re-ran all 8 migrations clean (no data carried over, by choice). Old Seoul project (`prdkdbzajakobyoqbasm`) to be deleted. Now co-located with Vercel `bom1`. `.env.local` + Vercel env vars updated. Memory `reference_supabase.md` updated. (DB password was pasted in chat — flagged for rotation.)

Polish roadmap (plan at `~/.claude/plans/plan-for-making-this-ticklish-harbor.md`, 6 sessions A–F).
User priorities — Delight + Reliability + Speed, plus Streaks/Insights, Reminders/Push, Account essentials.

Session A — Reliability foundation (this session):
- [x] **Error boundaries** — `app/error.tsx` (route-level), `app/dashboard/error.tsx` (renders inside dashboard layout so BottomNav stays usable), `app/global-error.tsx` (inline-styled, replaces root layout). Replaces blank-screen crashes with styled "Try again" / "Back to dashboard" fallbacks.
- [x] **`app/not-found.tsx`** — styled 404 with dashboard link (now prerenders as `/_not-found`).
- [x] **Reduced-motion support** — `@media (prefers-reduced-motion: reduce)` block in `globals.css` neutralizes all animations/transitions globally.
- [x] **Dialog focus management** — `delete-confirm.tsx` focuses Cancel on open (accidental Enter won't delete), Cancel has a visible focus ring, "Esc to cancel" hint added.
- [x] Build verified clean.

Remaining roadmap (one per session): B — Delight (haptics, confetti, shimmer skeletons, count-up, card depth); C — Speed (optimistic list inserts, parallelize dashboard profile+cards, prefetch); D — Streaks & insights; E — Reminders & web push; F — Account essentials (forgot-password, change email, data export, backdate logs).

### Session 21 — wrapped 2026-05-29

### Session 22 — 2026-05-30
**Session B — Delight & micro-interactions.**

- [x] **`lib/haptics.ts`** — `tap()` + `success()` wrappers around `navigator.vibrate()`, guarded for iOS/unsupported browsers and `prefers-reduced-motion`.
- [x] **Haptics wired** into: water glass tap, supplement toggle, energy level pick, sleep submit, workout submit, meditation timer finish (`success()` pulse).
- [x] **`count-up.tsx`** — `<CountUp>` client component animates numeric dashboard values from 0 → target on mount (700ms ease-out cubic); non-numeric values ("—", "High") render instantly; respects `prefers-reduced-motion`. Wired into all 8 dashboard card values.
- [x] **Shimmer skeletons** — replaced flat `animate-pulse` in `CardSkeleton`, `WideCardSkeleton`, and `dashboard/loading.tsx` with a left-to-right gradient shimmer (`@keyframes shimmer` in `globals.css`).
- [x] **`celebration-client.tsx`** — client wrapper fires a 12-piece CSS confetti burst once per day (localStorage flag keyed by IST date), skipped on `prefers-reduced-motion`. `CelebrationBanner` now wrapped in it; banner gains `animate-celebrate + animate-goal-glow` spring entrance.
- [x] **Card press depth** — dashboard cards gain `hover:-translate-y-0.5` + drop shadow lift; energy/sleep/workout submit buttons gain `active:scale-95`.
- [x] `globals.css`: `shimmer` + `confetti-fall` keyframes added.
- [x] Build clean, pushed.

### Session 22 — wrapped 2026-05-30

### Session 23 — 2026-05-30
**Session C — Speed & perceived performance.**

Dashboard streaming:
- [x] **Cached `getUser()`** (`lib/supabase/server.ts`) — `React.cache()` wrapper so layout + page + every card share ONE auth round-trip per render.
- [x] **Cached `getDashboardProfile()`** (`_components/get-profile.ts`) — the greeting, `WaterCard`, `CaloriesCard` and `CelebrationBanner` all read the profile through this; deduped to a single query per render.
- [x] **Streamed shell** (`page.tsx`) — greeting + onboarding gate moved into a Suspense'd `<Greeting>`; the card grid now paints immediately instead of blocking on the profile fetch. `WaterCard`/`CaloriesCard`/`CelebrationBanner` self-fetch their targets via the cached profile, in parallel with their own data query (target props dropped).

Optimistic list inserts (deferred since Session 14):
- [x] **Workout** — `workout-today.tsx` client wrapper holds today's list as `useOptimistic`; `WorkoutForm` gained an `onOptimisticAdd` callback and prepends a dimmed row (spinner, no delete) instantly on submit, replaced when the server revalidates.
- [x] **Meals** — `meals-today.tsx` same pattern; `AddMealForm` appends an optimistic row. Calorie/macro/micro totals stay server-computed (optimistic row only carries calories) and reconcile on revalidation. `page.tsx` normalises the nested-relation shape into `MealRow` before passing down.

Misc:
- [x] **Prefetch audit** — dashboard cards + `BottomNav` already use default `<Link>` prefetch; analytics CTA intentionally keeps `prefetch={false}`. Nothing disabled inappropriately — no change needed.
- [x] **Fonts** (`layout.tsx`) — explicit `display: 'swap'` on both Geist fonts (matches next/font default; documents intent, guarantees no FOIT). Header icon already preloaded via `next/image priority`.
- [x] Build clean, pushed.

### Session 23 — wrapped 2026-05-30

### Session 24 — 2026-05-30
**Session D — Streaks & insights (first feature session).**

Streak engine:
- [x] **`lib/streaks.ts`** — pure, testable helpers: `addDays`, `streakFromDates` (current + best consecutive runs; current anchors at today, or yesterday as a grace so it doesn't read 0 before today's logged), and `allInDates` (intersection of per-tracker date sets). Supplements excluded from the historical all-in definition — past pill state isn't stored, so including them would misreport old days (documented in-file).

Dashboard:
- [x] **`_components/streak-badge.tsx`** — flame pill beside the greeting showing the current all-in streak (water target + meal + workout + sleep + energy + meditation all logged). Runs 6 parallel index-backed queries over a 90-day window in its own Suspense boundary, so it never blocks the card grid. Renders nothing at streak 0. Profile (water target) read via the cached `getDashboardProfile`.

Analytics — all derived from data already fetched over the selected range (NO new queries):
- [x] **Weekly recap** (`insights.tsx` → `WeeklyRecap`) — "this week vs last": workouts, avg sleep, on-target calorie days, each with a coloured ↑/↓ delta chip. Rendered only when range ≥ 14d (needs two full weeks).
- [x] **Smart insights** (`SmartInsights`) — rule-based: sleep on training days vs rest (≥0.5h gap), most consistent training weekday. Shows up to 2 lines.
- [x] **Personal bests** (`PersonalBestsCard`) — longest workout (min), best workout streak (via `streakFromDates` over non-rest dates), best sleep (h).
- [x] Build clean, pushed.

Note: streak/insight automated tests skipped — `lib/streaks.ts` is TS and the `test:sw` harness is plain-JS only; relied on `npm run build` type-check + manual verification instead.

### Session 24 — wrapped 2026-05-30

### Session 25 — 2026-05-30
**Session E — Reminders & web push (biggest infra lift; feature session).**

End-to-end daily check-in push notification.

DB:
- [x] **`0009_push.sql`** — `push_subscriptions` (endpoint UNIQUE, p256dh, auth) + RLS (users manage their own; the cron reads all rows via the service-role key, which bypasses RLS). **User must run this migration in Supabase SQL Editor.**

Server:
- [x] **`lib/supabase/service.ts`** — service-role client (`server-only`, bypasses RLS) for the cron. Reads `SUPABASE_SERVICE_ROLE_KEY`.
- [x] **`lib/push/web-push.ts`** — VAPID-configured `sendPush`; reports 404/410 as `gone` so the caller prunes dead subscriptions.
- [x] **`app/api/cron/reminders/route.ts`** — Node-runtime `GET`, `Authorization: Bearer ${CRON_SECRET}` auth (Vercel injects this header automatically). Builds today's per-user completion via a fixed set of whole-table queries (not per-user), pushes a nudge only to subscribed users who haven't finished all 6 core check-ins (skips the all-in), prunes expired endpoints.
- [x] **`vercel.json`** — cron `30 13 * * *` UTC = 19:00 IST, once/day (Vercel Hobby plan cron limit). More frequent needs paid plan or external free cron hitting the same endpoint with the Bearer header.

Client:
- [x] **`/dashboard/profile/notifications`** page + `notifications-client.tsx` — feature-detects support, requests `Notification.permission`, subscribes via `PushManager` (VAPID public key), persists subscription through `saveSubscription` action. Gracefully shows "unavailable" in `next dev` (SW only registers in prod) and "blocked" when permission denied. Haptics on toggle. New **Reminders** row in the profile menu.

Service worker (**v6 → v7**):
- [x] `push` handler shows the notification; `notificationclick` focuses an existing window or opens the deep link (`/dashboard`).
- [x] `test-sw.mjs` — +5 push/notificationclick assertions; **26 passing**.

Env vars (added to `.env.local` + `.env.example` template + RUNBOOK): `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `SUPABASE_SERVICE_ROLE_KEY` (placeholder — user fills from Supabase), `CRON_SECRET`. Deps added: `web-push` + `@types/web-push`.

**User action items to go live:** (1) run `0009_push.sql`; (2) paste `service_role` key into `.env.local` + add ALL push env vars to Vercel; (3) redeploy; (4) load live site once to activate SW v7; (5) Profile → Reminders → Enable (only works on deployed/installed app, not dev). VAPID private key + CRON_SECRET were generated this session — keep them secret.

**Go-live confirmed (2026-05-30):** user ran migration `0009_push.sql` and added all push env vars to Vercel. Live URL `https://health-tracker-six-gilt.vercel.app`. Reminders enabled via Profile → Reminders on the deployed app. Daily cron will fire 19:00 IST.

### Session 25 — wrapped 2026-05-30

### Session 26 — 2026-05-30
**Session F — Account essentials (final roadmap session).**

Forgot / reset password:
- [x] **`(auth)/actions.ts`** — `requestPasswordReset` (`resetPasswordForEmail`, redirectTo `/auth/confirm?next=/reset-password`; always redirects to login with a generic message to avoid account enumeration) + `updatePassword` (`updateUser`, requires the recovery session).
- [x] **`/forgot-password`** + **`/reset-password`** pages + forms (`useFormStatus` spinners). Reset page renders an "invalid/expired link" state with a "request a new link" CTA when there's no recovery session.
- [x] **`/auth/confirm` route** — establishes the session from the email link, handling both PKCE (`code` → `exchangeCodeForSession`) and OTP (`token_hash`+`type` → `verifyOtp`), then redirects to `next`. Used by both password reset and email change.
- [x] **"Forgot?" link** beside the password label on the login form.

Change email:
- [x] **`updateEmail`** in `profile/actions.ts` — `supabase.auth.updateUser({ email }, { emailRedirectTo })`; change applies only after the user confirms via the emailed link.
- [x] **`change-email-form.tsx`** wired into `/profile/account`. Removed the read-only email field from `AccountForm` (the change-email card owns it now; `AccountForm` is name-only).

Export my data:
- [x] **`/api/export`** — Node route, RLS-scoped, streams every row of the user's data (profile, custom foods, all 10 tracker tables) as a downloadable JSON. Push subscriptions excluded (device keys, not health data). **"Export my data"** row added to the profile menu (plain `<a download>`, not a `<Link>`).

Deferred: **backdating logs** on energy/meditation/sleep/workout — weight + measurements already support it; the rest entangle with the optimistic-by-date state, so left for a focused follow-up.

**Supabase config note for go-live:** the reset/confirm flow needs the deployed origin + `http://localhost:3000` listed under Supabase → Authentication → URL Configuration → Redirect URLs (allow `/auth/confirm`). Site URL should be the live Vercel URL.

### Session 26 — wrapped 2026-05-30

**Polish roadmap (A–F) complete.** Only follow-up left: backdating logs on the remaining trackers.

### Session 27 — 2026-05-31
**Splash screen — logo + app name + loading progress bar.**

- [x] **`app/splash-screen.tsx`** — in-app full-screen splash overlay shown on cold/full page loads (first open or hard refresh; NOT client-side nav, since the root layout persists). Logo (`HealthTrackerIcon.png`) + "Health Tracker" wordmark + a progress bar that creeps to 90% while loading then fills to 100% on the window `load` event, then fades out. SSR'd into the initial HTML so it shows instantly (no FOUC); respects `prefers-reduced-motion` (dismisses immediately); safety-capped at 3s if `load` never fires. Mounted once in the root layout (`z-[100]`, above BottomNav/SyncManager).
- [x] **Manifest** (`app/manifest.ts`) — `name` + `short_name` → "Health Tracker" (was "Healthtracker") so the OS-generated launch splash shows the proper name beside the icon on `#0a0a0a`. Note: the native PWA splash is OS-controlled and can't host a progress bar — that's why the in-app overlay exists.
- [x] **Metadata** (`app/layout.tsx`) — `title` / `applicationName` / `appleWebApp.title` aligned to "Health Tracker".
- [x] Build clean, pushed.

### Session 27 — wrapped 2026-05-31

### Session 28 — 2026-05-31
**Export-data confirmation.**

- [x] **`export-data-button.tsx`** — replaced the profile menu's direct-download `<a href="/api/export" download>` with a client confirmation dialog (accent-styled, non-destructive; same `<dialog>` shell as `DeleteConfirm` but not red). On confirm, a programmatic same-origin anchor click triggers `/api/export` (server `Content-Disposition` supplies the filename). Backdrop-click + Esc cancel; focus lands on Download. Prevents accidental taps from dumping a JSON download.
- [x] Build clean, pushed.

### Session 28 — wrapped 2026-05-31

### Session 29 — 2026-06-03
**Public SaaS landing page + Terms of Use + Privacy Policy.**

Until now `/` redirected unauthenticated visitors straight to `/login` — no public face for two audiences who matter: potential dev-services clients viewing this as a portfolio project, and real users evaluating the app.

Route changes:
- [x] **Deleted** `app/page.tsx` (the redirect).
- [x] **`app/(marketing)/` route group** — shared layout (`MarketingHeader` sticky/blurred + `MarketingFooter` 4-col) wrapping the landing + legal pages. Isolates marketing from the dashboard's BottomNav/SyncManager.
- [x] **`/`** → single-scroll landing with 8 sections.
- [x] **`/terms`** + **`/privacy`** → standalone legal pages, styled via a shared `LegalShell` component.

Landing sections (in order):
1. **Hero** — auth-aware CTA (`Get started — free` for guests, `Open dashboard` for signed-in), live mockups of the Calories + Water cards as the hero visual.
2. **What it tracks** — 9 feature cards (Water/Meals/Workouts/Sleep/Weight/Body/Energy/Meditation/Supplements).
3. **Smart onboarding** — Mifflin-St Jeor pitch + step-progress mockup with auto-calculated daily targets.
4. **Insights & streaks** — pure-SVG weight chart, weekly recap card, personal bests, smart insight, 14-day streak mockup.
5. **Offline-first PWA** — phone-frame mockup containing the water grid + an offline-pending pill + a reminder notification.
6. **Privacy** — 4-point trust grid (RLS isolation, no ads/tracking, JSON export, encryption).
7. **Pricing** — single `₹0 forever` card with feature checklist.
8. **Built by Pratyush** — pitch + 9-chip tech stack + 4 contact buttons (Email / Portfolio / LinkedIn / X) + closing user CTA.

Visuals:
- [x] **100% CSS mockups** — `_components/mockups/` houses reusable primitives (`WaterMockup`, `CaloriesMockup`, `ChartMockup`, `StreakMockup`, `PhoneMockup`, `OnboardingMockup`). No external screenshots needed; theme matches perfectly.
- [x] **Brand icons** — `LinkedinIcon` + `XIcon` inlined as SVG (lucide-react dropped brand icons). Exported from `marketing-footer.tsx` for reuse in `built-by-section`.
- [x] **Auth-aware** — `MarketingHeader` and `Hero` / `PricingSection` / `BuiltBySection` use the cached `getUser()` from `lib/supabase/server.ts` (one auth round-trip per render).

Legal content (real, not boilerplate):
- [x] **Terms** — 14 sections including the health disclaimer, Mifflin-St Jeor estimation caveat, acceptable-use rules (no scraping/automation), `as-is` warranty disclaimer, ₹0 liability cap (service is free), India governing law.
- [x] **Privacy** — 15 sections reflecting actual implementation: what we collect vs deliberately don't (no analytics SDKs, no ad IDs, no location, no HealthKit/Google Fit), Mumbai (`ap-south-1`) storage, third-party processors (Supabase / Vercel / USDA FDC) with their own privacy-policy links, RLS isolation, the only-cookie-is-auth statement, opt-in push details, real data-rights routes (Profile → Export my data / Danger zone / email for account deletion).

SEO: page-level `metadata` exports on landing + both legal pages; OpenGraph image uses existing `/HealthTrackerIcon.png`.

Middleware untouched — `/`, `/terms`, `/privacy` were already public per the existing matcher.

Build clean. `npm run test:sw` still 26/26.

### Session 29 — wrapped 2026-06-03

### Session 30 — 2026-06-11
**Dashboard polish: calorie-card height fix + contextual tip box + share-as-image.**

Shared helper:
- [x] **`lib/dashboard/daily-status.ts`** — cached `getDailyStatus(userId, today)` returning per-tracker `{done, …values}` for all 7 check-ins plus `doneCount` / `totalChecks` / `allDone`. Single source of truth for the "done today" rules (water≥target, ≥1 meal, ≥1 workout, sleep>0, energy set, meditation>0, supplements all-taken-or-none). `CelebrationBanner` refactored to consume it (behavior identical, queries deduped with the tip box via React `cache()`).

Calorie card fix (`dashboard-cards.tsx`, `CardUI` only):
- [x] Root cause: value + unit rendered **inline**, so 4-digit calorie values (~2000+) wrapped to a second line on a half-width card and grew the whole grid row; the `overTarget` paragraph added a third line.
- [x] Fix: number on its own line (`tabular-nums`), unit stacked beneath with `truncate` (can never wrap); over-target indicator moved into the header as a compact red `OVER` chip beside the icon. Card heights now uniform regardless of value magnitude.

Contextual tip box:
- [x] **`daily-tip.tsx`** — server component below the card grid. Picks the **first unmet** check-in in a friendly priority order (water → meals → workout → sleep → energy → meditation → supplements; supplements skipped if user has none) and renders a tappable accent-tinted nudge deep-linking to that tracker ("Start with a glass of water 💧", "Even 10 minutes counts — log a workout"…). 3 phrasings per tracker, rotated by day-of-month. Shows "{N}/{total} done today". Returns `null` when `allDone` — mutually exclusive with `CelebrationBanner`.

Share as image:
- [x] **`/api/share-card`** (`route.tsx`, Node runtime) — `ImageResponse` from **`next/og`** (built into Next, no new dep). 1080×1350 portrait branded card from the user's real day: app icon + wordmark + IST date header, flame + N-day streak hero (reuses `lib/streaks.ts` over a 90-day window; "Today's check-in" if streak 0), 6–7 metric tiles (accent border/tint when done, muted when pending), tagline + live URL footer. Inline SVG flame (no emoji fetch); icon read from `public/` once (module-cached); 401 when signed out. Satori constraints respected: inline styles, hex colors, explicit margins (no Tailwind, no gap).
- [x] **`share-button.tsx`** — "Share today" button below the tip/celebration on the dashboard. Fetches the PNG → `File` → **`navigator.share({files})`** (native sheet → WhatsApp/IG/etc.) when `canShare` supports files; **download fallback** otherwise. `tap()`/`success()` haptics, Preparing… spinner, AbortError (user closed sheet) treated as non-error.
- [x] **JSX in API route** ⇒ file must be `route.tsx`, and `_`-prefixed API folders are private (unroutable) — both hit during testing.

Verified: build clean (34 routes), `test:sw` 26/26, share-card render eyeballed via a temp no-auth route (since removed) — branding/tints/streak all correct; unauthenticated request returns 401.

### Session 30 — wrapped 2026-06-11

### Session 31 — 2026-06-11
**Share-text URL + micronutrient removal + 22 Indian foods seeded.**

Share image:
- [x] **`share-button.tsx`** — share text now ends with `Track yours: https://health-tracker-six-gilt.vercel.app`. URL deliberately placed in `text` (not the `url` field) — WhatsApp and most targets drop `url` when files are attached but keep links in text clickable.

Micronutrients removed (iron / calcium / B12 / zinc — **fiber kept** per user decision):
- [x] **UI/actions** — meals page (Micronutrients section deleted, fibre stays in the macro grid), `meals/actions.ts` (no micro denormalisation on insert), `foods-actions.ts` (custom-food type + insert + USDA nutrient mapping trimmed to kcal/P/C/F/fiber), `new-food-panel.tsx` ("+ Add micros" toggle gone), profile targets form/page/action (micros card gone, fibre target stays; unused `parseFloat_` helper deleted).
- [x] **`0010_remove_micros.sql`** — drops the 4 columns from `foods` + `meals` and the 4 `daily_*_target` columns from `profiles`; rebuilds `daily_summaries` view without micro totals (`fiber_total` kept). View must drop before columns (dependency). Export route unaffected (`select('*')`).
- [x] CLAUDE.md schema section updated.

Food library:
- [x] **`0011_seed_indian_foods.sql`** — 22 global foods with estimated macros per requested serving (IFCT/USDA averages + Lay's/Real labels): idli, medu vada, sambar, namkeen vermicelli, dal makhani, mix veg, aloo beans, veg momos (8 pc), spring roll, Lays salted 50g, makhana plain + ghee-roasted, veg paneer sandwich, kadhi chawal, rajma chawal, chole kulche, aloo kulcha, paneer kulcha, sweet lassi, Real mix fruit juice, mango shake, banana shake (250ml variant).
- [x] **3 skipped as already in 0005** with the same serving: Paneer Butter Masala (1 katori), Paneer Paratha (1 piece), Bhindi Sabzi (1 katori).

**User action items:** run `0010_remove_micros.sql` (⚠️ permanently deletes logged micro data) then `0011_seed_indian_foods.sql` in Supabase SQL Editor. App code tolerates either order vs deploy.

### Session 31 — wrapped 2026-06-11

### Session 32 — 2026-06-11
**Revamp R1 — UI foundation: design tokens + shared primitives. (Completed across two pushes.)**

Full revamp roadmap planned this session (R1–R6, plan at `~/.claude/plans/now-lets-make-a-hazy-quasar.md`): R1 UI foundation → R2 UX polish (empty states/a11y/spinners) → R3 meals recents/frequents/repeat-yesterday → R4 meals favorites (one migration) → R5 security hardening (headers/CSP report-only, offline-queue whitelist, validation sweep, timing-safe cron, rate limits) → R6 speed. Audit verdict: RLS + middleware verified sound (untouched); gaps are primitives duplication, contrast, meal friction, missing headers.

R1 shipped this session:
- [x] **Contrast token** — `--color-fg-muted` `#888888` → `#a1a1a1` (~7.2:1 on #0a0a0a, was ~4.6:1 barely-AA). One-line token change, propagates app-wide.
- [x] **`app/_components/ui.tsx`** — app-level shared primitives (client module): `Card`, `Field` (label + optional `error` with `useId`-wired `aria-invalid`/`aria-describedby` via `cloneElement`; `caps` label variant for auth pages; `labelRight` slot), `TextInput`/`TextArea`/`Select`/`SearchInput`/`NumberInput` with 3 tones (`card` bg-bg px-3 py-2.5 · `page` bg-surface px-4 py-3 · `compact` bg-surface px-2.5 py-2 text-sm) + `mono` flag, `Button` (`primary|ghost|danger` × `md|lg`), `SubmitButton` (spinner state, optional idle `icon`, variant-aware spinner colors, `onClick` passthrough for haptics), `Spinner`, `Chip`.
- [x] **`profile/_form-ui.tsx`** → re-export shim (3 profile forms unchanged).
- [x] **Migrated to primitives:** sleep-form, weight-form, measurements-form, workout-form, meditation manual-log-form, meals add-meal-form (incl. CategoryChip → shared `Chip`, search → `SearchInput`), new-food-panel (compact tone; local 10px-caps Field kept for visual parity).

R1 completion (second push):
- [x] **Auth forms** — login/signup/forgot/reset migrated to `Field caps` + `TextInput tone="page"` + shared `SubmitButton` (login's "Forgot?" link via the `labelRight` slot). Local Spinner/SubmitBtn duplicates deleted.
- [x] **Onboarding** — step-about/step-body migrated; inline error `<p>`s replaced by `Field error` (gains `aria-invalid`/`aria-describedby`). Local Field helpers deleted.
- [x] **Profile** — account-form, change-email-form, recalculate-section migrated (incl. its py-3 submit → `SubmitButton lg`). Local Field helper deleted.
- [x] **Intentionally NOT migrated:** supplement-checklist's two inputs (distinct `rounded-lg text-sm placeholder:` style), change-email's read-only current-email input, delete-confirm/export-data-button focus classes (dialog buttons, not form inputs).

Build clean; `test:sw` 26/26. Only pre-existing lint noise (project has never gated on lint).

**Next: R2 — UX polish** (empty states via generalized `Empty`, remaining spinners, skip link, water-grid focus/aria, `Field error` wiring at validation sites, aria-live on dynamic values).

### Session 32 — wrapped 2026-06-11

### Session 33 — 2026-06-11
**Revamp R2 — UX polish: empty states + a11y.**

Empty states:
- [x] **`_components/empty-state.tsx`** — shared `EmptyState` (optional lucide icon + label + optional hint; `compact` trims padding for inline lists, default `h-44` for chart placeholders).
- [x] **Analytics** — local `Empty` in `charts.tsx` deleted; 3 chart placeholders (weight/meals/sleep) now use `EmptyState`.
- [x] **Today-lists upgraded** from a plain centered `<p>` to `EmptyState` with icon + actionable hint: meals-today (UtensilsCrossed — "Search the library above…"), workout-today (Dumbbell — "Pick a type above…"), supplements (Pill — "Add your first one below.").

A11y:
- [x] **Skip link** — first focusable element in `dashboard/layout.tsx` (`sr-only` until focused), targets `#main-content`; the children wrapper gets `id="main-content"` + `tabIndex={-1}`.
- [x] **Water grid** — glass buttons gain `aria-pressed={filled}`, cleaner `aria-label="Glass N of {target}"`, and a `focus-visible:ring-2 ring-accent` keyboard ring. Water count display gets `aria-live="polite"` so taps are announced.
- [x] **CountUp** — the animating number is now `aria-hidden`; the final value is exposed once via an `sr-only` span, so screen readers read e.g. "1840" once instead of every animation frame.

R1's `Field error` plumbing (aria-invalid/aria-describedby) already covers inline form-validation a11y; remaining server-action forms surface errors via `SavedToast` (`role="status"`, already present). Remaining submit spinners were all converted in R1.

Build clean; `test:sw` 26/26.

### Session 33 — wrapped 2026-06-11

### Session 34 — 2026-06-11
**Revamp R3 — Meals overhaul pt 1: recents, frequents, repeat-yesterday, smart defaults, search ranking. No migration.**

All derived from existing `meals` history — zero schema change.

Page ([meals/page.tsx](app/dashboard/meals/page.tsx)):
- [x] One added query to the existing `Promise.all`: last 30 days of `food_id, date, time` (newest-first). Derived in JS:
  - **recents** — distinct food, most-recent first, top 8.
  - **frequents** — by log count desc, deduped against recents, top 8.
  - **hadYesterday** — any history row dated yesterday (drives the repeat button).
- [x] **Smart default meal type** — computed from the IST wall-clock hour server-side (<11 breakfast, <16 lunch, <21 dinner, else snack) and passed down, so the Type picker opens on the likely meal.

Server action ([meals/actions.ts](app/dashboard/meals/actions.ts)):
- [x] **`repeatYesterday()`** — re-inserts every meal from yesterday onto today, recomputing macros fresh from the current `foods` rows (not copied from yesterday's denormalised values, so edited foods stay correct); silently skips foods deleted since. Returns `{ ok, count }`.

Form ([add-meal-form.tsx](app/dashboard/meals/add-meal-form.tsx)):
- [x] **Idle state now useful** — previously rendered nothing with no query; now shows **Recent** + **Frequent** sections (extracted `FoodRow` + `FoodSection`, one-tap select).
- [x] **Scored search ranking** — replaced the all-words-substring filter with `scoreFood`: prefix-of-name (3) > word-boundary in name (2) > substring (1), plus a +0.5 boost for recents/frequents; sorted by score then name, 12 cap.
- [x] Default meal type wired into the picker.

List ([meals-today.tsx](app/dashboard/meals/meals-today.tsx)):
- [x] **"Repeat yesterday's meals"** button in the empty state (only when `hadYesterday`), `useTransition` + `tap()`/`success()` haptics + inline error; relies on the action's `revalidatePath` to refresh.

Build clean; `test:sw` 26/26.

### Session 34 — wrapped 2026-06-11

### Session 35 — 2026-06-11
**Revamp R4 — Meals favorites. The one migration in the revamp roadmap.**

DB:
- [x] **`0012_food_favorites.sql`** — `food_favorites(user_id, food_id, created_at, PK(user_id,food_id))`, FK `food_id → foods` / `user_id → auth.users`, both `ON DELETE CASCADE`. Join table (not a column on `foods`) because foods are a shared global library. RLS: single `FOR ALL` own-rows policy (`auth.uid() = user_id` in USING + WITH CHECK). Index on `user_id`. **User must run this in Supabase SQL Editor.**

Server ([foods-actions.ts](app/dashboard/meals/foods-actions.ts)):
- [x] **`getFavoriteIds()`** — cached per render; returns the user's starred food ids.
- [x] **`toggleFavorite(foodId, next)`** — upsert (idempotent via PK) or delete; revalidates `/dashboard/meals`.

UI:
- [x] **Page** ([meals/page.tsx](app/dashboard/meals/page.tsx)) — `getFavoriteIds()` added to the `Promise.all`; resolves a sorted `favorites: Food[]` and passes `favorites` + `favoriteIds` down.
- [x] **Form** ([add-meal-form.tsx](app/dashboard/meals/add-meal-form.tsx)) — optimistic `favSet` (instant star toggle, rolls back on server error, haptic `tap()`); `FoodRow` restructured into a select-button + a separate star button (`aria-pressed`, `Star` filled when favorited); **Favorites** section renders above Recent/Frequent when idle; search ranking now adds **+1** for favorites (on top of +0.5 recents/frequents).
- Favorites stay **online-only** (offline queue untouched), matching meals' existing stance.

**User action item:** run `0012_food_favorites.sql` in Supabase SQL Editor. Degrades gracefully pre-migration — `getFavoriteIds` returns `[]` on the missing-table error (supabase-js returns `{data:null,error}`, doesn't throw), and `toggleFavorite` rolls back the optimistic star; no crash, favorites just don't persist until the table exists.

Build clean; `test:sw` 26/26.

### Session 35 — wrapped 2026-06-11

### Session 36 — 2026-06-11
**Revamp R5 — Security hardening. No RLS/middleware changes (both verified sound in the audit); pure defense-in-depth. No migration.**

- [x] **Security headers** ([next.config.ts](next.config.ts) `headers()` for `/:path*`) — HSTS (`max-age=63072000; includeSubDomains`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`. **CSP shipped as `Content-Security-Policy-Report-Only`** (default-src 'self'; script/style 'unsafe-inline'; connect-src 'self' + Supabase https/wss; frame-ancestors 'none'; base-uri/form-action 'self'; object-src 'none'). Report-Only first so we can confirm no violations in prod before flipping to enforce (SW + Next inline runtime + Tailwind inline styles are the risk).
- [x] **Offline-queue whitelist** ([lib/offline/queue.ts](lib/offline/queue.ts) `drain()`) — replays only the 8 known tracker tables + `insert|upsert`; anything else (a hand-edited IDB entry targeting e.g. `profiles`) is dropped + `console.warn`'d. RLS already bounds writes to own rows; this is belt-and-braces.
- [x] **Validation sweep** — signup password 8–72 (bcrypt's 72-byte ceiling) + email `@` check + name ≤100; reset-password floor 8 (form `minLength` + action); `addMeal` validates `meal_type` against the 5-value enum + `serving_multiplier ∈ (0,50]`; `createCustomFood` caps name/brand/serving_desc ≤120, notes ≤500; profile `updateAccount` name ≤100.
- [x] **Timing-safe cron** ([api/cron/reminders](app/api/cron/reminders/route.ts)) — `crypto.timingSafeEqual` (length-guarded) replaces the `!==` string compare on the Bearer secret.
- [x] **Rate limiting** ([lib/rate-limit.ts](lib/rate-limit.ts)) — in-memory per-user token bucket (5/min), applied to `/api/export` and `/api/share-card` → 429 + `Retry-After`. Per-lambda state, free-tier-safe; blunts a single hammering client (the endpoints are auth-gated, low-risk).

**Follow-up (not this session):** after one clean prod deploy with no CSP report violations, flip `Content-Security-Policy-Report-Only` → `Content-Security-Policy` in next.config.ts to enforce. Test PWA install + offline before flipping.

Build clean; `test:sw` 26/26.

### Session 36 — wrapped 2026-06-11

### Session 37 — 2026-06-11
**Revamp R6 — Speed. Final roadmap phase. No migration.**

Key win — **stop double-querying the dashboard**: every card used to run its own per-tracker Supabase query AND the tip box + celebration banner re-queried the same data via `getDailyStatus` — roughly 2× the round-trips for identical data.

- [x] **Cards now read the cached `getDailyStatus`** — [dashboard-cards.tsx](app/dashboard/_components/dashboard-cards.tsx) rewritten: the 7 per-card async components (each with its own query) collapsed into one `DashboardCards` server component that awaits `getDailyStatus(userId, today)` once and renders all cards from it. `CardUI` (incl. the Session-30 calorie fix) + skeletons unchanged. Since `getDailyStatus` is `cache()`'d, the card grid + tip + banner share ONE batch per render. Net: ~9 duplicate per-tracker queries eliminated (~24 → ~16 distinct dashboard queries; the cut is the entire duplicated card layer).
- [x] **`DashboardCardsSkeleton`** — the whole grid streams behind one Suspense boundary (water wide + 6 card skeletons) instead of 7 separate boundaries. All cards resolve together off the flat parallel `Promise.all` (co-located bom1↔ap-south-1, so wall-clock is ~same or better with half the queries gone).
- [x] **Tip + celebration share one boundary** ([page.tsx](app/dashboard/page.tsx)) — both await the same cached status and are mutually exclusive, so they're under a single `<Suspense>`.
- [x] **Prefetch audit** — `BottomNav` already uses default `<Link>` prefetch on all three tabs; analytics CTA intentionally keeps `prefetch={false}`. No change.
- [x] **PPR** — deliberately skipped (Next 16 churn + free-tier caution), per plan.
- [x] Comment in [get-profile.ts](app/dashboard/_components/get-profile.ts) updated to the new consumer set.

Build clean; `test:sw` 26/26.

**Revamp roadmap R1–R6 COMPLETE.** Both prior open follow-ups dropped by the user (Session 38): CSP stays `Report-Only`, and backdating logs is shelved. No tracked follow-ups remain.

### Session 37 — wrapped 2026-06-11

### Session 38 — 2026-06-11
**Daily tip — randomize across all pending check-ins.**

- [x] **`daily-tip.tsx`** — the tip used to pick the **first unmet** check-in in a fixed order (water → meals → …), so a user who hadn't hit their water goal saw the water tip for most of the day. Now it collects **all** unmet check-ins (`unmetKeys`, supplements still excluded when the user has no pills) and picks one at **random**, plus a random phrasing from that tracker's pool. Re-rolled on every dashboard load (server component renders per request). `firstUnmet` + the date-derived phrasing index removed.
- [x] **Backlog cleanup** — per user, the two remaining follow-ups (flip CSP to enforce; backdating logs) are intentionally dropped, not deferred.

Build clean.

### Session 38 — wrapped 2026-06-11

### Session 39 — 2026-06-17
**Share card — glossy "refined premium" redesign.**

The share PNG ([api/share-card/route.tsx](app/api/share-card/route.tsx)) looked flat (solid bg, flat tiles, plain borders, Satori's default sans). Refreshed it within Satori's CSS subset (gradients / box-shadow / text gradient — no blur/filter):

- [x] **Bundled Geist + Geist Mono** — 4 OFL TTFs (Geist Regular/Bold, GeistMono Medium/Bold) committed under `app/api/share-card/fonts/`, sourced from the `vercel/geist-font` repo. Loaded once, module-cached via `readFile` (mirrors `getIconDataUrl`), passed to `ImageResponse.fonts`. Wrapped in try/catch → falls back to system sans if a read fails (never 500s). Text uses `Geist`; all numerals use `Geist Mono`.
- [x] **Atmospheric background** — layered radial-gradient accent glow behind the hero + faint cool depth glow bottom-right, over `#0a0a0a`, plus a subtle inset 1px frame.
- [x] **Glassy tiles** — gradient sheen (top highlight) + `box-shadow` (drop shadow for lift + inset top bevel); done tiles get an accent gradient fill, accent border, accent outer glow, and a check glyph (top-right). Pending tiles stay dark glass.
- [x] **Streak hero** — flame wrapped with a radial glow disc behind it; streak number is gradient text (`backgroundClip:'text'`, bright→accent) with a glow `textShadow`, in Geist Mono. Streak-0 "Today's check-in" headline gets the same gradient+glow.
- [x] **Header/footer polish** — icon accent ring; gradient hairline divider; URL in a bordered accent pill.
- [x] Card `MUTED` bumped `#888` → `#a1a1a1` to match the app's R1 token.
- [x] Card JSX extracted into a private `renderShareCard(data)` (GET still gathers data/auth/rate-limit/streak). Verified via a **temporary mock-data preview route** (since removed) at two states (streak 12 + streak 0) — both render glossy, Geist Mono numerals correct, 7-tile + footer layout fits 1080×1350 with no clipping.
- Note: the progress-bar idea from the plan was dropped — with 7 tiles it risked overflowing the fixed-height canvas; the gradient/glow/glass treatment carries the premium feel without it.

Build clean (34 routes); `test:sw` 26/26.

### Session 39 — wrapped 2026-06-17

### Session 40 — 2026-06-17
**Share card — fix first-attempt "something went wrong" (cold-start flakiness).**

Symptom: the first share tap of a session failed ("Something went wrong"), the second always worked — the classic `next/og` serverless cold start (Satori/resvg WASM init throws, or the now-heavier render — 4 fonts + gradients — 504s before warming). Started after the Session-39 glossy redesign made the render heavier.

- [x] **Transparent client retry** ([share-button.tsx](app/dashboard/_components/share-button.tsx)) — extracted `fetchCardBlob()` that fetches `/api/share-card` (`cache: 'no-store'`), and on a non-ok/throw waits 600ms and retries **once** before surfacing the error. The warm second internal attempt succeeds, so the user never sees the cold hiccup. The native-share/`AbortError` (user-cancel) path is unchanged and outside the retry.
- [x] **`maxDuration = 60`** ([api/share-card/route.tsx](app/api/share-card/route.tsx)) — gives the cold render headroom so it doesn't 504 before warming (Hobby allows up to 60s).
- Kept all 4 Geist fonts + the glossy design; the retry covers the residual cold-start cost (slightly longer "Preparing…" on the first share of a session).

Build clean; `test:sw` 26/26.

### Session 40 — wrapped 2026-06-17

### Session 41 — 2026-06-17
**Food library — 13 more foods seeded.**

- [x] **`0013_seed_more_foods.sql`** — 13 global library foods with estimated macros (IFCT/USDA averages, typical Indian servings): Besan/Sooji Cheela, Besan/Sooji Bread Cheela, Veg Pakoda (1 plate), Corn Flakes (plain, dry — milk logged separately), Almonds/Cashews/Raisins (1 handful ~15g), Poori, Veg Burger, Gulab Jamun, Masala Dosa. Macro-only columns (micros dropped in 0010); `is_custom=false`, `created_by=null`. Verified none duplicate existing rows (library's "Oats Cheela" is distinct).

**User action item:** run `0013_seed_more_foods.sql` in Supabase SQL Editor. No app deploy needed — global rows appear in meal search once run.

### Session 41 — wrapped 2026-06-17