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
- **B12 capsule (Admed Pharma)** — Methylcobalamin 1500mcg + Alpha Lipoic Acid 100mg + Folic Acid 1.5mg + B6 3mg (0 kcal)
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

### Session 1 — [date when complete]
- [x] Project bootstrap, Supabase setup, Auth, deployed to Vercel

### Session 2 — TBD
- [ ] Home dashboard, water tracker, meal logging

### Session 3 — TBD
- [ ] Analytics, PWA polish, food library seeding