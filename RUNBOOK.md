# Runbook — daily ops cheat sheet

Quick reference for starting / stopping / poking at the app. For first-time setup or onboarding, see [README.md](./README.md). For project context, see [CLAUDE.md](./CLAUDE.md).

---

## ▶️ Start the app (everyday)

From the project root:

```bash
npm run dev
```

Wait for `✓ Ready in ...` (~1 second). Then open:

- **On this machine**: http://localhost:3000
- **On your phone (same Wi-Fi)**: http://192.168.x.x:3000 — the URL is printed in the terminal as "Network:". Useful for testing the PWA feel.

Sign in with the email/password you used during signup (Supabase auth).

---

## ⏹️ Stop the app

In the terminal running `npm run dev`: press **Ctrl+C**.

If the terminal is gone or it didn't actually stop (port still answering), kill all node processes:

```bash
taskkill //F //IM node.exe
```

(That's a Windows nuke — fine here since this machine doesn't run anything else on Node.)

Verify:
```bash
curl -sI http://localhost:3000
```
should fail / hang. If it returns 307 or 200, the server is still running somewhere.

---

## 💾 Resource use

The dev server runs ~4 node.exe processes and uses **~2 GB RAM** when idle. Fine to leave running while working; close it when you're done for the day.

---

## 🔑 Where things live

| Thing | Location |
|---|---|
| Supabase URL + publishable key | `.env.local` (gitignored) |
| Supabase project | https://supabase.com/dashboard → `health-tracker-app` |
| GitHub repo | https://github.com/pratyushaswal-git/health-tracker (private) |
| Database password + secret key | Your password manager (NOT in this repo) |
| SQL migrations | `supabase/migrations/` (run them via Supabase SQL Editor in order) |
| Project context for Claude | `CLAUDE.md` |
| Memory for Claude across sessions | `~/.claude/projects/.../memory/` |

If `.env.local` is missing (e.g. fresh clone), copy `.env.example` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL` from Supabase → Settings → API
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (called "Publishable key" in newer Supabase UI)

---

## 🔧 Common commands

```bash
npm install              # install deps (only after pulling new package.json)
npm run dev              # start dev server
npm run build            # production build (use to verify TS / catch errors)
npm run start            # serve the production build (after npm run build)
npm run lint             # ESLint
```

---

## 🧪 Common ops

### Reset today's water for testing
```sql
-- run in Supabase → SQL Editor as your user (not postgres)
delete from water_logs where user_id = auth.uid() and date = current_date;
```
Or just tap glass #1 then untap it from the UI.

### See today's totals
```sql
select * from daily_summaries
where user_id = auth.uid() and date = current_date;
```

### Add a custom food (no UI yet)
```sql
insert into foods (name, brand, serving_size_g, serving_description,
                   calories, protein_g, carbs_g, fat_g, fiber_g,
                   is_custom, created_by)
values ('Some food', null, 100, '1 serving', 200, 10, 20, 5, 2, true, auth.uid());
```

### Apply a new migration
1. Open `supabase/migrations/000X_*.sql` in your editor
2. Copy contents
3. Supabase dashboard → SQL Editor → New query → paste → Run
4. Migrations are NOT auto-applied; you run each new one manually

---

## 🔔 Reminders / Web Push (Session E)

Daily check-in push notification. Stack: VAPID keypair + `push_subscriptions` table + SW `push` handler + a Vercel Cron that calls `/api/cron/reminders`.

### One-time setup
1. **Run migration** `0009_push.sql` in Supabase → SQL Editor (creates `push_subscriptions` + RLS).
2. **VAPID keys** — already generated and in `.env.local` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). To regenerate: `node -e "console.log(require('web-push').generateVAPIDKeys())"`.
3. **Service-role key** — Supabase → Settings → API → `service_role` secret → paste into `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`. The cron needs it to read everyone's subscriptions + today's logs (bypasses RLS). **Never expose this key client-side.**
4. **Vercel env vars** — add ALL of these in Vercel → Settings → Environment Variables (Production): `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`. Redeploy after.

### How it behaves
- Schedule: `vercel.json` cron runs `30 13 * * *` UTC = **19:00 IST daily** (once/day — the max on Vercel's Hobby/free plan).
- It pushes only to users who haven't finished all 6 core check-ins today; users already "all-in" are skipped. Expired subscriptions are auto-pruned.
- Vercel injects `Authorization: Bearer $CRON_SECRET` automatically; the route rejects anything else with 401.

### Test the cron manually
```bash
curl -i https://health-tracker-six-gilt.vercel.app/api/cron/reminders \
  -H "Authorization: Bearer <your CRON_SECRET>"
```
Returns `{ sent, skipped, removed }`.

### Enable reminders as a user
Profile → Reminders → "Enable reminders". **Only works in the deployed/installed app** — the service worker isn't registered in `next dev`, so the toggle shows "unavailable" locally. Test on the live URL or the installed PWA.

### Gotchas
- iOS: push requires the app be **added to the Home Screen** (iOS 16.4+); it won't work in the Safari tab.
- More frequent than once/day needs a paid Vercel plan or an external free cron (e.g. cron-job.org) hitting the same endpoint with the Bearer header.
- Bumped the SW to **v7** for the push handlers — load the live site once online to activate it.

---

## 🚀 Git workflow

```bash
git status               # what's changed
git add .                # stage everything (sensitive files are gitignored)
git commit -m "message"  # commit
git push                 # push to GitHub
git log --oneline -10    # recent history
```

Sensitive files that are **already gitignored**: `.env.local`, `creds.txt`, `node_modules/`, `.claude/`.

---

## 🐞 Troubleshooting

**Dev server died, localhost:3000 not responding**
```bash
taskkill //F //IM node.exe
npm run dev
```

**Sign in works but dashboard shows no name / errors**
Profiles row trigger probably didn't fire. Check Supabase → Database → Functions for `handle_new_user`. If missing, re-run migration `0001_initial_schema.sql`.

**Add Meal dropdown is empty**
Run `0002_seed_foods.sql` in SQL Editor.

**Energy / Meditation cards showing "—" forever**
Run `0003_energy_meditation.sql` in SQL Editor.

**Build fails on Vercel but works locally**
Known issue with Next.js 16 `proxy.ts` not yet supported by Vercel. Workaround pinned for next session: pin `next@15` and rename `proxy.ts` → `middleware.ts`.

**Lost the publishable key**
Supabase dashboard → Settings → API → "Publishable key" (anon key). Paste into `.env.local`.

**Want to log in but don't remember password**
Supabase dashboard → Authentication → Users → click your user → "Send password recovery". Or just create a new password.

---

## 📋 What to do at end of session with Claude

1. Check `git status` — make sure intended files are committed.
2. Update CLAUDE.md's Session log if Claude didn't already.
3. Commit + push.
4. Press Ctrl+C to stop dev server (or close the terminal).
5. Close the Supabase tab if you had it open.
