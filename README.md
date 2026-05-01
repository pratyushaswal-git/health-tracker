# Healthtracker

Personal health & fitness tracking PWA. Solo user (Pratyush). Replaces an outgrown Notion system. Mobile-first, "Add to Home Screen" on phone.

> **Project context lives in [CLAUDE.md](./CLAUDE.md)** — daily targets, design tokens, schema spec, session log. Read that first if you're picking the project back up after a break.

---

## Tech stack

| Layer        | Tool                                        |
| ------------ | ------------------------------------------- |
| Framework    | Next.js 16 (App Router) + TypeScript        |
| Styling      | Tailwind CSS v4, dark theme                 |
| Auth + DB    | Supabase (free tier)                        |
| Charting     | Recharts                                    |
| Icons        | lucide-react                                |
| Package mgr  | npm                                         |
| Deploy       | Vercel (free tier) — currently unblocked locally, deploy deferred |
| Hosting repo | https://github.com/pratyushaswal-git/health-tracker (private) |

---

## Run locally (after a fresh clone)

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env.local`

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://prdkdbzajakobyoqbasm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_<...>
```

The publishable key (anon key) is in **Supabase Dashboard → Project Settings → API**. Don't commit `.env.local` — it's gitignored.

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000.

### 4. Other useful commands

```bash
npm run build       # production build (verifies TS + builds)
npm run start       # serve the production build
npm run lint        # ESLint
```

---

## Database setup (one-time, fresh Supabase project)

Migrations live in [`supabase/migrations/`](./supabase/migrations/). Run them in order via **Supabase Dashboard → SQL Editor → New query**, paste, Run.

| Order | File                          | Purpose                                                                |
| ----- | ----------------------------- | ---------------------------------------------------------------------- |
| 1     | `0001_initial_schema.sql`     | 8 tables, `daily_summaries` view, RLS policies, signup trigger         |
| 2     | `0002_seed_foods.sql`         | 15 starter foods (Pratyush's supplements + common Indian items)        |

After running migration 1, a row is auto-created in `profiles` whenever a user signs up via Supabase Auth.

### Auth provider settings

In **Supabase Dashboard → Authentication → Providers → Email**:
- **Confirm email**: optional. Off = instant signup; On = email-link verification required.

In **Authentication → URL Configuration** (only matters once deployed):
- **Site URL**: production URL (e.g. `https://healthtracker.vercel.app`)
- **Redirect URLs**: include `http://localhost:3000/**` and your production URL

---

## Project structure

```
healthtracker/
├── app/
│   ├── (auth)/                    # route group (no /auth in URL)
│   │   ├── actions.ts             # login, signup, signout server actions
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx               # 6-card grid, links to per-tracker pages
│   │   ├── water/                 # 16-tap water tracker
│   │   │   ├── page.tsx
│   │   │   ├── water-grid.tsx     # client component (optimistic updates)
│   │   │   └── actions.ts         # setGlasses
│   │   └── meals/
│   │       ├── page.tsx           # totals + macro bars + list
│   │       ├── add-meal-form.tsx  # client form
│   │       └── actions.ts         # addMeal, deleteMeal
│   ├── globals.css                # dark theme tokens (#0a0a0a / #c8ff00 / #f0f0f0)
│   ├── layout.tsx
│   └── page.tsx                   # / → redirects to /dashboard
├── lib/
│   ├── date.ts                    # IST date helper
│   └── supabase/
│       ├── client.ts              # browser client
│       ├── middleware.ts          # session refresh helper (used by proxy.ts)
│       └── server.ts              # server component / action client
├── proxy.ts                       # Next.js 16 — session refresh + route protection
├── supabase/migrations/           # SQL migrations (run in order via SQL Editor)
└── CLAUDE.md                      # design + scope spec, session log
```

### Key conventions

- **Server components by default**; `'use client'` only for interactivity.
- **Server actions** (`'use server'`) for all mutations. Form submission via `<form action={action}>`.
- **Dates** — always compute "today" via `todayIST()` in [`lib/date.ts`](./lib/date.ts). Don't rely on server UTC.
- **Macros denormalised** at insert time on `meals` rows so historical edits to a food row don't retroactively rewrite logged kcal.
- **RLS is on** for all user tables. Each user only sees their own rows. Foods with `created_by IS NULL` are shared globally.

---

## Features status

| Feature                     | Status   |
| --------------------------- | -------- |
| Auth (email + password)     | ✅ done  |
| Dashboard (6-card grid)     | ✅ done — water, calories, workout, sleep, weight wired to live data |
| Water tracker               | ✅ done  |
| Meal logging                | ✅ done — uses seeded foods list |
| USDA food search            | ⏳ deferred |
| Workout logging             | ⏳ todo  |
| Sleep / weight / measurements logging | ⏳ todo  |
| Analytics / charts          | ⏳ todo  |
| PWA manifest + offline      | ⏳ todo  |
| Vercel deploy               | 🚧 build succeeds, runtime returns 404 — likely Next 16 `proxy.ts` not yet supported by Vercel adapter. May need to pin `next@15` and revert `proxy.ts` → `middleware.ts`. |

---

## Common tasks

### Add a new food manually

Either insert via Supabase SQL Editor:

```sql
insert into foods (name, brand, serving_size_g, serving_description,
                   calories, protein_g, carbs_g, fat_g, fiber_g,
                   is_custom, created_by)
values ('Your food', null, 100, '1 serving', 200, 10, 20, 5, 2, false, null);
```

Or build a UI for it (todo).

### Reset water for today

```sql
delete from water_logs
where user_id = auth.uid() and date = current_date;  -- run as your user, not postgres
```

Or just tap glass #1 then untap it in the UI.

### Inspect today's totals

```sql
select * from daily_summaries
where user_id = auth.uid() and date = current_date;
```

---

## Troubleshooting

- **Dev server died, localhost:3000 not responding** — `npm run dev` again. If port is held, `taskkill //F //IM node.exe` (Windows) and retry.
- **Sign in works but dashboard shows no name** — the `profiles` row trigger didn't fire. Check the `handle_new_user` trigger exists in Supabase → Database → Functions.
- **Add Meal dropdown is empty** — run `0002_seed_foods.sql` in the SQL Editor.
- **Day rollover wrong** — IST is hardcoded in `lib/date.ts`. If you travel, update the timezone.

---

## License

Personal use only. Not licensed for redistribution.
