# Pratyush Health App — Project Context

## What this is
A personal health & fitness tracking PWA. Single user (just me). Replaces a Notion-based system I outgrew. Mobile-first, works via "Add to Home Screen" on phone.

---

## About the user (Pratyush)
- 28yo male, vegetarian, based in Hyderabad, India
- 95kg, 174cm, lightly active
- Goal: ~0.5kg/week sustainable weight loss
- Trains ~6 days/week (mostly strength, some yoga, walk/run, striking)
- Follows a Tuesday weekly fast
- Runs multiple businesses: Vajra Fitness, SheCares Fertility, Marshi Vibes, software services

## Daily nutrition targets
- Calories: 2,290 kcal
- Protein: 120g
- Carbs: 245g
- Fat: 70g
- Water: 4L (16 glasses × 250ml)

## Current supplement stack (log as meal entries, type = "Supplement")
- **Shilajit** — 300–500mg daily with milk (0 kcal, trace macros)
- **Supracal** nightly — Calcium Citrate + Zinc + Magnesium + Vit D3 (0 kcal)
- **B12 capsule** — Methylcobalamin 1500mcg + Alpha Lipoic Acid 100mg + Folic Acid 1.5mg + B6 3mg (0 kcal)
- **B-Protin powder** — 30g scoop = 115.8 kcal, 12g protein, 15.6g carbs, 0.6g fat (usually mixed with milk)

## Common foods to seed in the foods table
- **Pintola High Protein Oats (Chocolate)** — 50g serving: 196 kcal, 12.5g protein, 27.3g carbs, 4.8g fiber, 4g fat
- **Pintola Oats + 250ml cow milk** — 352 kcal, 20.7g protein, 39.3g carbs, 4.8g fiber, 13g fat
- **B-Protin (30g) + 250ml milk** — ~272 kcal, 20.2g protein, 27.6g carbs, 9g fat
- Common Indian vegetarian meals: paratha, dal chawal, kachori, chai, rice-based dishes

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

### `water_logs`
- id, user_id, date (date), glasses_count (int), total_ml (computed: glasses × 250)

### `foods` (custom food library)
- id, name, brand (nullable), serving_size_g, serving_description (e.g. "1 scoop", "1 paratha")
- calories, protein_g, carbs_g, fat_g, fiber_g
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

### `daily_summaries` (database VIEW, not a table)
- date, calories_total, protein_total, carbs_total, fat_total, fiber_total
- water_ml, water_goal_hit (bool), workout_done (bool), sleep_hours, weight_kg

---

## Core features (priority order)

1. **Auth** — Supabase Auth, email + password, single user
2. **Home dashboard** — Today at a glance: water progress ring, calories + macro bars, workout status, sleep hours, current weight
3. **Water tracker** — 16 tap-to-add glass icons, resets at midnight, history view
4. **Meal logging** — Search foods (USDA API + custom foods table), pick serving size, autofills macros
5. **Workout logging** — Type, duration, notes, quick log
6. **Sleep + weight + measurements** — Quick daily logs
7. **Analytics** — Weekly summaries, weight trend, calorie trend, workout consistency, mood/energy charts
8. **PWA** — Manifest, service worker, "Add to Home Screen" on iOS/Android, basic offline caching

---

## Design principles

- **Mobile-first always**. Assume thumbs, not mouse. Big tap targets (min 44×44px).
- **Dark theme by default** (#0a0a0a background, #c8ff00 accent, #f0f0f0 text).
- **Minimal formatting in UI**. Numbers in monospace font (DM Mono or similar).
- **Logging should be 1–3 taps max**. If it takes more, redesign.
- **Don't over-engineer**. Solo user, no need for multi-tenancy paranoia, but Row Level Security (RLS) is still on.
- **Animations subtle**. Brief transitions, no flashy stuff.
- **Empty states matter**. First-time experience should guide, not confuse.

## Coding conventions

- Use TypeScript strictly. No `any` unless truly necessary.
- Server components by default; use `'use client'` only when needed (interactivity, hooks).
- API routes in `app/api/*/route.ts`.
- Database queries via Supabase client, with proper error handling.
- Comment non-obvious code so future-me can understand.
- Keep files under ~300 lines where reasonable. Extract components.

## What NOT to do

- Don't sync to Notion. App is the source of truth now.
- Don't build native iOS/Android apps. PWA only.
- Don't add features I haven't asked for. Ship the basics first.
- Don't use any paid services beyond what's necessary. Free tier only.
- Don't push to git or deploy without my explicit approval.

---

## Working style with me

- I prefer click-by-click instructions for anything I need to do (Supabase dashboard, Vercel, etc.). I'm not a developer but comfortable with terminals.
- Always ask before destructive actions or anything costing money.
- Show me what you're about to do before running it.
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
- [~] **Vercel deploy partially blocked** — build succeeds but live URLs return 404. Suspected Next.js 16.2.4 + `proxy.ts` not yet supported by Vercel's runtime. **Deferred** until features stabilise. Workaround on next attempt: pin Next.js to v15 if 16 still fails.

### Session 2 — 2026-05-01 (paused, resuming next session)
- [x] Water tracker — `/dashboard/water` with 16-tap glass grid, optimistic updates, single-tap precision (tap glass #N to set count = N)
- [x] Server-side IST date helper (`lib/date.ts`) so day boundaries match user's wall clock
- [x] Dashboard cards wired to real data (water, calories, workout, sleep, weight) and made into Links to per-tracker pages
- [x] Foods seed migration `0002_seed_foods.sql` applied to Supabase — 15 rows
- [x] Meal logging — `/dashboard/meals` with totals, macro bars, add-meal form (food dropdown + servings + meal_type), delete
- [x] Project README written with click-by-click setup, structure, troubleshooting
- [ ] USDA FoodData Central integration (deferred — using seeded list for now)
- [ ] Workout / sleep / weight / measurements logging UIs (dashboard cards link to placeholders that 404 right now)

### Session 3 — 2026-05-02 (in progress)
**Trackers built:**
- [x] Workout logging — `/dashboard/workout`: type select, duration, notes; auto-reset after submit; 7-day active streak
- [x] Sleep logging — `/dashboard/sleep`: hours + 4-quality radio; 7-day avg
- [x] Weight logging — `/dashboard/weight`: kg input, Recharts line chart (60d) with goal reference, history with delta per row, stats: latest / from start / to goal
- [x] Measurements — `/dashboard/measurements`: waist/chest/arms (all optional)

**UX feedback round (Pratyush asks, 2026-05-02):**
- [x] Bigger back button (shared `<TrackerHeader>` component) applied to all 9 tracker pages
- [x] Success toast (`<SavedToast>`) on every "log" action via `useActionState` + `FormState`; auto-clears after 2.5s
- [x] Edit older entries: weight + measurements now accept `?date=YYYY-MM-DD`; history rows are clickable
- [x] Energy log — `/dashboard/energy`: 3-button picker (high/med/low), once per day, 14-day history
- [x] Meditation — `/dashboard/meditation`: in-app circular timer (3/5/10/15/20 preset), auto-logs on completion w/ chime, manual fallback log; today/week/streak summary
- [x] Searchable food picker on `/dashboard/meals` — typeahead filter on name + brand, top-8 results, click-to-select with summary card
- [x] Migration `0003_energy_meditation.sql` — 2 new tables (`energy_logs`, `meditation_logs`) + RLS

**Known issues at end of session:**
- [ ] **Measurements history row click doesn't navigate** — refactored from `<table>+<Link>` to `<ul>+<Link>` grid rows but Pratyush still reported it not working. Needs fresh debug next session — possibly an HMR caching artefact, possibly something with the `?date=` search param + Next 16 server component refresh. Confirm behaviour after a hard reload first.

**Backlog for next session:**
- [ ] Fix measurements history click (above)
- [ ] Re-attempt Vercel deploy (likely pin `next@15` and rename `proxy.ts` → `middleware.ts`)
- [ ] Analytics page (weekly summaries, weight + calorie trends)
- [ ] PWA manifest + service worker for "Add to Home Screen"
- [ ] USDA FoodData Central food search
- [ ] UI to add custom foods (currently only via SQL)

### Session 3 — wrapped 2026-05-02
Committed + pushed as Session 3. Resumes from "Known issues" + "Backlog" above.

### Session 4 — 2026-05-03
**Bug fix (carry-over):**
- [x] Measurements history edit — replaced URL-param + `key={editDate}` remount approach with a self-contained client form: date picker inside the form (defaults to today, max-bounded), controlled inputs that auto-prefill when date changes, delete button (only shown when entry exists for that date) with native `confirm()`. History table is now view-only. Same root cause was uncontrolled `defaultValue` not refreshing on re-render — fully sidestepped by going controlled.

**Analytics page — `/dashboard/analytics`:**
- [x] Range selector pill: 7d / 30d / 90d (URL `?range=`, default 30d)
- [x] Top stats grid (2×2): weight Δ, avg kcal/day, active days, avg sleep + water-goal-hit %
- [x] Recharts: weight line (with goal reference), calories bar (target reference, bars turn orange over target), sleep line (7h reference)
- [x] Workout consistency: square calendar grid (7 cols), color-coded by workout type, tooltip on hover
- [x] On-target score % at top-right of Calories / Workout / Sleep cards (≥80% accent, ≥50% neutral)

**Bottom navigation + Profile:**
- [x] `app/dashboard/layout.tsx` adds fixed bottom `<BottomNav>` to all dashboard pages (Home / Analytics / Profile)
- [x] Active tab highlighted, ~64px touch targets, iOS safe-area-inset-bottom handled
- [x] Removed top-header Analytics + Sign-out links from dashboard
- [x] `/dashboard/profile`: name, height, starting/goal weight, all daily targets (kcal/water/protein/carbs/fat); sign-out at bottom
- [x] Sleep chart reference line tightened from 8h → 7h per ask

**Backlog for next session:**
- [ ] Re-attempt Vercel deploy (likely pin `next@15` and rename `proxy.ts` → `middleware.ts`)
- [ ] PWA manifest + service worker for "Add to Home Screen"
- [ ] USDA FoodData Central food search
- [ ] UI to add custom foods (currently only via SQL)

### Session 4 — wrapped 2026-05-03
Committed + pushed. Resume from backlog above.

### Session 5 — 2026-05-04
**Pratyush's polish list (7 asks):**
- [x] **#1 + #2** — Confirmation on every delete + replace browser-default `confirm()` with a styled dialog. New `_components/delete-confirm.tsx` (HTML `<dialog>` + backdrop blur + red warning + Cancel/Delete + ESC). Refactored `deleteMeal/deleteWorkout/deleteWeight/deleteMeditation` to take direct args and return `{ ok, error? }`. Applied to meals, workouts, weight history, meditation sessions, and measurements.
- [x] **#3** — Weight tracker: in-form date picker (default today, max-bounded). Controlled inputs prefill from history when date changes. History list is view-only; per-row delete uses `<DeleteConfirm>`. Same pattern as measurements.
- [x] **#4 + #5 + #6** — Visual completion state on dashboard:
  - Water tracker page: celebration banner (Trophy icon, animated pop-in, glow ring, soft chime) appears the moment you cross the daily target. Tapped glass scales up briefly.
  - Dashboard cards: when a tracker is "logged today" the icon fills with accent green, label color shifts, and the card gets a faint accent tint. Completion criteria are goal-based for water, and "any entry today" for the rest.
  - New keyframe animations in `globals.css` (`celebrate-pop`, `glass-pop`, `goal-glow`).
- [x] Wrote `RUNBOOK.md` — daily ops cheat sheet (start/stop server, kill stuck processes, common SQL ops, troubleshooting).

**Deferred (next session):**
- [ ] **#7** — Calorie progress bar turns red + "OVER TARGET" label on the dashboard CALORIES card and macro bars on the meals page when totals exceed targets. Discussed but not yet implemented.

**Backlog (still):**
- [ ] Re-attempt Vercel deploy
- [ ] PWA manifest + service worker
- [ ] USDA FoodData Central food search
- [ ] UI to add custom foods

### Session 5 — wrapped 2026-05-04
Committed + pushed. Resume from #7 + backlog.

### Session 6 — 2026-05-05
- [x] **#7 (carryover)** — Over-target indicator: dashboard CALORIES card border + bg + label + icon + bar all turn red when today's kcal > target, with "OVER TARGET" badge below the bar. Generic `overTarget` prop added to the Card type. Meals page totals card likewise turns red with "Over target · +N kcal" line; each `MacroBar` independently goes red with an "OVER" tag below if that specific macro is over.
- [x] **Workout card** on dashboard now shows total minutes today + session count (e.g. `45 mins · 2 sessions`) instead of the latest single workout.
- [x] **Fibre + micronutrients (iron, calcium, B12, zinc)**:
  - Migration `0004_add_micros.sql`: adds 4 micro columns to `foods` and `meals`, adds 5 daily target columns to `profiles` (fibre + 4 micros), backfills known seed foods with realistic values (Supracal, B12 capsule, milk, oats, dal chawal, etc.), rebuilds `daily_summaries` view to include micro totals.
  - `addMeal` action now denormalises iron/calcium/b12/zinc onto each meal row.
  - `/dashboard/meals`: macros section is now 2×2 (Protein/Carbs/Fat/Fibre); new "Micronutrients" section below shows Iron/Calcium/B12/Zinc bars with same over-target paint.
  - `/dashboard/profile`: new "Daily targets · micros" card lets Pratyush edit all 5 thresholds; macros card now also includes Fibre.
  - `MacroBar` accepts a `decimals` prop so micros render to 1dp.
- [x] **#3** — Imported Pratyush's Notion food library via migration `0005_seed_foods_from_notion.sql`: 80 foods across 10 categories (grain / dal / dairy / supplement / beverage / fruit / vegetable / snack / condiment / other). Per his rule, items are split (e.g. "PB toast + tea" → separate rows). Migration also adds `category` (indexed) and `notes` columns to `foods`, seeds reasonable iron/calcium/B12/zinc for dairy/dal/supplements/fruits, and safely dedupes overlapping rows from the original 0002 seed (only deletes entries that have no meal references, to avoid breaking history under the on-delete-restrict FK).

**Migrations applied this session (Pratyush ran in Supabase SQL Editor):**
- [x] `0004_add_micros.sql`
- [x] `0005_seed_foods_from_notion.sql`

**Backlog (carried):**
- [ ] Re-attempt Vercel deploy
- [ ] PWA manifest + service worker
- [ ] USDA FoodData Central food search
- [ ] UI to add custom foods
- [ ] Category filter chip on the meals food picker (now possible since `foods.category` exists)
- [ ] Reference CSV — `C:\Users\Pratyush\Downloads\food_library.csv` was the source for 0005; consider committing a copy under `supabase/seed-data/` so future Notion exports can diff against it.

### Session 6 — wrapped 2026-05-05
Committed + pushed: over-target indicator, workout-totals card, fibre + micros (migration 0004), Notion food library import (migration 0005). Resume from backlog above.

### Session 7 — 2026-05-04 (Plan A — Vercel + PWA)
**Vercel deploy fixed** (commits 5ae0402 → ce8121a → 2c8cd7b → f716eb7):
- Original 404 was Vercel's edge bundler not picking up `proxy.ts`. Renamed back to `middleware.ts` with `middleware` function export (Next 16 keeps middleware.ts as deprecated-but-supported fallback).
- That surfaced a second issue: Vercel's edge bundler refused the `@/lib/supabase/middleware` import — combination of (1) name collision with the root `middleware.ts` and (2) the `@/` path alias not being resolved at the edge bundling step. Renamed the helper to `lib/supabase/session.ts` and switched the root middleware to a relative import. Build then passed.
- Then runtime crashed with `MIDDLEWARE_INVOCATION_FAILED` despite env vars being correctly set in Vercel's UI. Pratyush's fix was to **delete the Vercel project entirely and re-import from scratch** — this resolved whatever stale config was breaking middleware invocation. New URL: **https://health-tracker-six-gilt.vercel.app**
- Stripped the temporary debug try/catch wrapper from `middleware.ts` once the deploy was healthy.

**PWA shipped** (commit f716eb7):
- `app/manifest.ts` exposed at `/manifest.webmanifest`. start_url=/dashboard, display=standalone, theme + bg = #0a0a0a, references /icon and /apple-icon.
- `app/icon.tsx` — 192×192 PNG generated at build time via `next/og` ImageResponse. Black square with a 4px accent border and a green "H" letterform.
- `app/apple-icon.tsx` — 180×180 variant for iOS, no border (iOS applies its own squircle mask).
- `app/layout.tsx` metadata: `appleWebApp` (capable, status bar style, title), `formatDetection.telephone: false`, `viewportFit: 'cover'` for safe-area handling.
- App is installable on iOS (Safari → Share → Add to Home Screen) and Android (Chrome's install prompt).

**Pending user action when resuming:**
- [ ] Pratyush should update Supabase Auth → URL Configuration: Site URL = `https://health-tracker-six-gilt.vercel.app`, redirect URLs include both that domain and `http://localhost:3000/**`. Otherwise email-confirmation links will redirect back to localhost from production.

**Backlog (carried):**
- [ ] USDA FoodData Central food search
- [ ] UI to add custom foods (currently SQL-only)
- [ ] Category filter chip on the meals food picker (`foods.category` exists since 0005)
- [ ] Maybe commit a copy of `food_library.csv` under `supabase/seed-data/`
- [ ] Service worker for offline support (manifest alone is enough for installability; SW would add cache + offline)

### Session 7 — wrapped 2026-05-04
App is live and installable. Resume from "Pending user action" + backlog.

### Session 8 — 2026-05-07
**Three meals-page features shipped in one go:**

- [x] **UI to add custom foods** — new `+ New food (custom or USDA)` dashed button below the search input on `/dashboard/meals`. Opens an inline panel with two tabs (no page jump). Manual tab: name, brand, category (10 presets), serving size + description, calories + macros, plus collapsible "Add micros" (iron / calcium / B12 / zinc). Saved as `is_custom=true, created_by=user.id` so RLS scopes it to Pratyush only.
- [x] **Category filter chips** — horizontal scrollable chip row above the search box ("All" + every distinct `foods.category` present in the library). Tap to filter; with no query it shows top 12 in that category, with a query it intersects with the search.
- [x] **USDA FoodData Central search** — second tab in the same `+ New food` panel. Server action `searchUsda` calls `https://api.nal.usda.gov/fdc/v1/foods/search` with `dataType=Foundation,SR Legacy,Survey (FNDDS),Branded` and `pageSize=10`. Maps nutrient IDs → our schema (1008 kcal, 1003 P, 1005 C, 1004 F, 1079 fibre, 1089 Fe, 1087 Ca, 1178 B12, 1095 Zn). Values are per-100g across all data types for consistency. "Import" button calls `importUsdaFood` which delegates to `createCustomFood` (same RLS path) — imported foods become re-usable custom entries with `notes = "Imported from USDA FoodData Central (fdcId X, dataType Y)"`.
- [x] After saving (manual or USDA), the new food is injected into the local foods list and auto-selected in the meal form — no manual re-search needed.

**Files:**
- new: `app/dashboard/meals/foods-actions.ts`, `app/dashboard/meals/new-food-panel.tsx`
- modified: `app/dashboard/meals/add-meal-form.tsx`, `app/dashboard/meals/page.tsx`

**Env:** `USDA_API_KEY` added to `.env.local`. Server-only (no `NEXT_PUBLIC_` prefix) so the key never reaches the browser.

**Bugs hit & fixed mid-session:**
1. **Two parallel implementations** — uncommitted WIP existed in the main folder (separate `/dashboard/foods/new` page + `meals/usda-actions.ts`) from before this session. Pratyush picked the worktree's inline-panel design over the page-based one. The main-folder WIP is preserved in `git stash` (label: "WIP: main-folder new-food + USDA work, superseded by worktree branch") in case any logic needs to be salvaged later.
2. **Hydration error: `<form>` cannot be a descendant of `<form>`** — `ManualForm` and `UsdaSearch` were `<form onSubmit>` elements nested inside the parent meal `<form>`. Fixed by converting both to `<div>` with explicit `onClick` on the submit/search buttons + `onKeyDown` Enter-key handlers so Enter-to-submit still works.

**Backlog (carried):**
- [ ] Service worker for offline support (manifest alone gives installability)
- [ ] Maybe commit a copy of `food_library.csv` under `supabase/seed-data/`


**Cleanup at end of session:**
- Old main-folder WIP stash (`stash@{0}`) was dropped to avoid future confusion. The inline-panel design is now the only source of truth.

### Session 8 — wrapped 2026-05-07
Custom foods + category chips + USDA search all live (committed `92d9454`, pushed to `origin/main`). Resume from carried backlog above.

### Session 9 — 2026-05-07
**Performance & loading states — app was freezing blank for 3–5s on every navigation click.**

Root causes diagnosed:
- No `loading.tsx` files → Next.js had no skeleton to show while server components fetched data; UI went blank until the full page rendered
- Auth forms (login/signup) used raw server actions with no `useFormStatus` → zero feedback after tapping "Sign in"
- Navigation links had no active/pressed state → taps felt unregistered

**What shipped:**
- [x] **`loading.tsx` skeletons** — created for all 11 dashboard routes (`/dashboard`, `/water`, `/meals`, `/workout`, `/sleep`, `/weight`, `/measurements`, `/energy`, `/meditation`, `/analytics`, `/profile`). Next.js now shows animated pulse-skeleton instantly on navigation; data fills in when the server responds. Blank-screen wait is eliminated.
- [x] **Navigation progress bar** — `NavProgress` component (thin accent bar at top of screen) animates from 0→70% the moment any link is tapped, completes to 100% when the route resolves. Gives immediate visual feedback without requiring any API.
- [x] **Spinner on all form submit buttons** — replaced static icon with a spinning circle while `isPending` on every form: workout, sleep, weight, measurements, meditation, meals, add-food, profile.
- [x] **Auth form loading states** — `login/page.tsx` and `signup/page.tsx` were pure server components. Extracted forms to `LoginForm` / `SignupForm` client components using `useFormStatus`; "Sign in" button now spins and disables on tap.
- [x] **Tap feedback on dashboard cards + back button** — added `active:scale-95 active:opacity-80` to all dashboard card `<Link>` elements and the tracker back button for native-feeling press response.

**No migrations. No schema changes. No new env vars.**

**Backlog (carried):**
- [ ] Service worker for offline support
- [ ] Maybe commit a copy of `food_library.csv` under `supabase/seed-data/`

### Session 9 — wrapped 2026-05-07
Loading skeletons + button spinners + nav progress bar committed and pushed. Resume from backlog above.

### Session 10 — 2026-05-07
**Backlog completion + two new requests.**

- [x] **Water tracker — debounced saves + instant tapping** — removed `disabled={isPending}` which was blocking all 16 glass buttons during the server round-trip. Replaced `useTransition` with a `useRef` debounce timer: each tap updates `count` immediately (zero blocking), rapid taps batch into a single server call after 600ms silence. A small spinner dot + dim ml counter appear only while the actual save is in-flight. Rollback uses `committedCount` ref (last confirmed saved value) so failed saves revert correctly. Added `active:scale-90` on glass buttons for physical tap feel.
- [x] **Sign-out confirmation dialog** — new `sign-out-button.tsx` client component. Clicking "Sign out" opens an HTML `<dialog>` (same pattern as DeleteConfirm) with amber/orange LogOut icon, Cancel + Sign out buttons. "Sign out" button spins and disables while `signout()` server action runs. Profile `page.tsx` now uses `<SignOutButton />` instead of a bare form.
- [x] **Service worker (offline support)** — manual `public/sw.js` (no build plugin needed, avoids Next.js 16 Turbopack incompatibility with webpack-based PWA packages). Strategies: cache-first for `/_next/static/**` (content-hashed, cache forever); stale-while-revalidate for images; network-first with page cache fallback for navigation. Supabase/API calls always bypass the SW (network-only). Registered via inline `<script>` in `app/layout.tsx`.
- [x] **food_library.csv** — found in project root (not Downloads). Moved to `supabase/seed-data/food_library.csv` and committed.

**No migrations. No schema changes. No new env vars.**

**Backlog (carried):**
- [ ] food_library.csv — commit to `supabase/seed-data/` when file is available

### Session 10 — wrapped 2026-05-07
Committed + pushed. Resume from backlog above.

### Session 11 — 2026-05-07

- [x] **Onboarding wizard** — `/onboarding`: 5-step first-login flow (About You → Body Stats → Goal → Activity Level → Review & Confirm). Collects name, age, sex, weight, height, fitness goal, activity level. Calculates BMR (Mifflin-St Jeor), TDEE, daily calorie/protein/carbs/fat/water targets and saves them to the profile. Sets `setup_complete = true` on confirm, then redirects to dashboard. Existing users bypass it entirely (grandfathered via migration). Middleware now protects `/onboarding` (auth required).
- [x] **`lib/calculations.ts`** — pure exported helpers: `calculate()` (returns BMR, TDEE, calories, macros, water, BMI), `bmiCategory()`. Used by both onboarding and the profile recalculator so the formula lives in one place.
- [x] **Goal recalculator on profile page** — collapsible "Recalculate goals" section at the top of the Profile page. Pre-filled from saved values (age, sex, weight, height, goal, activity). On submit, re-runs the calculator and updates daily targets. Starting weight is preserved if already set.
- [x] **Clear all data (Danger Zone)** — red-bordered section at the bottom of Profile page. "Clear all data" button opens a `<DeleteConfirm>` dialog. On confirm, deletes all rows from water_logs, meals, workouts, sleep_logs, weight_logs, measurements, energy_logs, meditation_logs **for the signed-in user only** (scoped by `user_id` + RLS). Profile and custom foods are untouched.
- [x] **Migration `0006_onboarding.sql`** — adds `setup_complete`, `age`, `sex`, `activity_level`, `fitness_goal` columns to `profiles`.

**Pending user action:**
- [ ] Apply `supabase/migrations/0006_onboarding.sql` in Supabase SQL Editor (paste the file contents and run).

**Backlog (carried):**
- (none — backlog was cleared in session 10)

### Session 11 — wrapped 2026-05-07
Committed `afacc40` + pushed to `origin/main`. Resume after applying migration 0006.