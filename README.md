# Health Tracker

A mobile-first PWA for logging daily health habits: water, meals, workouts, sleep, weight, body
measurements, energy, meditation and supplements. Sign up, answer a short onboarding wizard that works
out your calorie, macro and water targets, then log each check-in in one to three taps. It installs to
the home screen on iOS and Android and keeps working offline.

**Live:** https://health-tracker-six-gilt.vercel.app

[![Tests](https://github.com/pratyushaswal-git/health-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/pratyushaswal-git/health-tracker/actions/workflows/tests.yml)

---

## Features

- **Onboarding wizard:** five steps (about you, body, activity, goal, review). It calculates BMR with
  Mifflin-St Jeor, then TDEE and your daily targets. You can rerun it later from the profile.
- **Dashboard:** today's progress across every tracker, a streak badge, a daily tip and a celebration when
  everything is done. Each card streams in on its own (Suspense), so the fast ones show first.
- **Trackers:** water (tap a glass), meals (search the shared food library, your own custom foods or the
  USDA FoodData Central API; favourites; macros copied onto the meal so later food edits don't rewrite
  history), workouts, sleep, weight with a trend chart, measurements, energy, a meditation timer, and a
  daily supplement checklist.
- **Analytics:** weekly and monthly trends and insights (Recharts, loaded on demand).
- **Offline first:** a service worker caches the app shell and pages, and logs made offline are queued
  in IndexedDB and synced when the connection returns.
- **Reminders:** opt-in Web Push. A Vercel cron runs daily and nudges only the users who haven't
  finished their check-ins.
- **Share card:** a generated 1080×1350 PNG of today's progress and streak (`next/og`).
- **Your data:** export everything as JSON, clear all your logs, change email, reset your password.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, server components and server actions), React 19, TypeScript |
| Styling | Tailwind CSS v4, dark theme |
| Database and auth | Supabase: Postgres with row level security on every table, email and password auth |
| Charts and icons | Recharts, lucide-react |
| Offline and push | Hand-written service worker (`public/sw.js`), `idb`, `web-push` |
| Hosting | Vercel (Mumbai region) and Supabase (`ap-south-1`) |

## Security and tests

Every table is protected by row level security, so each user can only reach their own rows. This
is tested, not assumed:

- **191 pgTAP checks** in [`supabase/tests/`](supabase/tests/), run by `supabase test db`. They cover every
  table in `public`. Signed-in users can't read, write, take over or delete each other's rows, a visitor
  with no session sees nothing, and every check is paired with a positive control so it can't pass by
  rejecting everything. Guard rails fail the suite if a future table ships without RLS and a policy, a view
  can read past RLS, or a new per-user table isn't covered.
- **Vitest** ([`tests/`](tests/)): the reminders cron rejects requests without the right `CRON_SECRET`, and
  the service-role client (which bypasses RLS) can only be imported by that cron route.
- **GitHub Actions** runs both on every push and pull request, against a throwaway local Supabase
  with every migration applied.

The suite found a real bug: deleting an account made that user's custom foods visible to everyone.
It is fixed by migration `0014` and is now a regression test. See
[`supabase/tests/README.md`](supabase/tests/README.md).

## Run it locally

You need Node 20+ and a Supabase project (the free tier is enough).

```bash
npm install
```

Create `.env.local` in the project root (it is gitignored):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key>

# Optional
USDA_API_KEY=<FoodData Central key>           # food search beyond the built-in library
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<vapid public>   # push reminders
VAPID_PRIVATE_KEY=<vapid private>
VAPID_SUBJECT=mailto:<you@example.com>
SUPABASE_SERVICE_ROLE_KEY=<service role key>  # only the reminders cron uses it
CRON_SECRET=<random string>                   # the cron route refuses requests without it
```

The URL and publishable key are in Supabase under Project Settings → API. Then set up the database
(below) and run:

```bash
npm run dev
```

Open http://localhost:3000.

### Database

The schema lives in [`supabase/migrations/`](supabase/migrations/) (`0001` to `0014`). On a fresh project,
run them in order in the Supabase SQL Editor, or use `supabase db push` with the Supabase CLI. Migrations
`0002`, `0005`, `0011` and `0013` seed the shared food library. Signing up creates a profile row through
the `handle_new_user` trigger.

## Commands

```bash
npm run dev        # dev server
npm run build      # production build (type-checks)
npm run lint       # ESLint
npm test           # Vitest
npm run test:sw    # service worker behaviour test (offline caching)
supabase start && supabase test db   # RLS tests (needs Docker and the Supabase CLI)
```

## Project layout

```
app/
├── (marketing)/        # landing page, privacy, terms
├── (auth)/             # login, signup, forgot and reset password
├── onboarding/         # the five-step targets wizard
├── dashboard/          # home plus one folder per tracker, analytics, profile
└── api/
    ├── cron/reminders/ # daily push reminders (Vercel cron, service role)
    ├── export/         # JSON export of your data
    └── share-card/     # progress PNG
lib/
├── supabase/           # browser, server, session and service-role clients
├── offline/            # IndexedDB queue and sync
├── push/               # Web Push sender
└── calculations.ts, streaks.ts, date.ts, ...
middleware.ts           # refreshes the Supabase session and protects routes
public/sw.js            # service worker
supabase/
├── migrations/         # SQL schema, policies and seed foods
└── tests/              # pgTAP RLS tests
tests/                  # Vitest
```

Day-to-day operations (testing the cron, enabling reminders, troubleshooting) are in
[RUNBOOK.md](RUNBOOK.md). Design decisions and the build history are in [CLAUDE.md](CLAUDE.md).

## License

© Pratyush. The source is public to read and learn from. It is not licensed for reuse or
redistribution.
