# Baron Betting Tips — Betting Prediction Platform

Production-ready football prediction platform built with Next.js App Router, Prisma/PostgreSQL, Auth.js (credentials) and a manual mobile-money payment approval flow.

## Stack

- Next.js 15 (App Router, Server Components, Server Actions)
- Tailwind CSS v4 + shadcn-style UI primitives (Radix, CVA, Lucide)
- PostgreSQL via Prisma 6
- Auth.js (NextAuth v5) — email/password (bcrypt), JWT sessions, middleware guards
- Supabase Storage (private bucket + signed URLs) with local-disk fallback

## Quick start

```bash
npm install
cp .env.example .env        # fill in the values
npm run db:push             # create tables
npm run db:seed             # admin account, settings, demo predictions
npm run dev                 # http://localhost:3000
```

Seed credentials come from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Change them before deploying.

## Environment variables

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (local Docker or Supabase) |
| `AUTH_SECRET` | JWT signing secret (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (optional) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for Storage (optional) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin credentials (`db:seed` only) |

The public origin is derived per request from the `Host` / `X-Forwarded-*` headers (`trustHost: true` in `src/lib/auth.config.ts`), so the app adapts automatically when deployed to a new domain or provider — no `AUTH_URL` or per-host configuration is required.

If the Supabase variables are empty, receipts are written to `public/uploads/receipts/` instead — fine for local development, not for serverless hosting. The Storage bucket is hardcoded to `receipts` unless `SUPABASE_STORAGE_BUCKET` is set.

## Switching to Supabase

1. Create a project. If your server has no IPv6, copy the **Supavisor pooler** URI (Project Settings → Database → Connection pooling, session mode, port 5432) into `DATABASE_URL`; the direct `db.<ref>.supabase.co` host is IPv6-only. Percent-encode special characters in the password (`@` → `%40`).
2. `npm run db:deploy` in production (`npm run db:push` for a quick sync during setup).
3. In Storage, create a **private** bucket named `receipts`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Keep the service role key server-side only — it bypasses RLS.
5. Nothing else changes: uploads use `sb:<key>` locators, and the admin dashboard renders 10-minute signed URLs.

## Business logic

- Tiers `FREE < VIP < VVIP`; `effectiveTier()` downgrades expired subscriptions at read time, so no cron is needed.
- Prediction content is never sent to the client unless the viewer's tier allows it — masking happens in the SQL select, not in CSS (`src/lib/predictions.ts`).
- One reusable `activateTier(userId, tier, durationDays)` (`src/lib/tier.ts`) is shared by admin approval and ready for a future payment webhook.
- A second pending payment request is blocked inside a transaction (`src/lib/payments.ts`), and the upgrade form disables itself while a request is `PENDING`.
- `/admin/**` and `/dashboard/**` are guarded by middleware; every admin server action re-checks the role server-side.

## Scripts

| Script | Action |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | `prisma generate && next build` |
| `npm run start` | Production server |
| `npm run db:push` | Sync schema without migrations |
| `npm run db:migrate` | Create a migration (dev) |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed admin, settings and demo tips |
| `npm run db:studio` | Prisma Studio |