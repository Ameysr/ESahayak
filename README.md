# Mini Buyer Lead Intake App

Capture, list, and manage buyer leads with validation, search/filter, and CSV import/export.

## Setup (env, migrate/seed, run locally)

1) Env (.env at project root):
```
# Postgres (recommended)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public"

# Or SQLite
# DATABASE_URL="file:./dev.db"

NEXTAUTH_SECRET="your-strong-secret"
NEXTAUTH_URL="http://localhost:3000"
```

2) Install & migrate:
```
pnpm install
pnpm prisma migrate dev
pnpm prisma generate
```

3) Run locally:
```
pnpm dev
# http://localhost:3000
```

## Design notes (validation, SSR vs client, ownership)

- Validation: Single Zod schema in `lib/validations.ts`, used on client (react-hook-form) and server (API).
- SSR vs client:
  - `/buyers` is SSR (server component) with real pagination, server-side filters/sort.
  - Search input is client-side with debounce that syncs URL params.
- Ownership: Anyone logged in can read all leads. Edit/Delete restricted to creator; enforced in API routes.
- Concurrency: Edit form sends hidden `updatedAt`; server rejects stale updates with a friendly error.
- Import/Export: Import validates each row (max 200) and inserts valid rows transactionally; export respects current filters/search.
- Rate limiting: Simple per-user limiter in `lib/rate-limit.ts` (Create 10/min, Update 20/min).
- Error boundaries: `app/error.tsx` and `app/global-error.tsx`.

## What’s done vs skipped 

Done:
- Stack per spec (Next.js App Router + TS, Prisma migrations, Zod, NextAuth).
- Create lead form with exact fields, client+server validation, history write, owner assignment.
- List & Search with SSR pagination, URL filters, debounced search, sort by updatedAt desc, required columns, actions.
- View & Edit with owner-only controls, concurrency check, and recent history.
- CSV Import (200 rows, per-row errors, transactional) and CSV Export (filtered).
- Rate limiting, error boundaries, empty states, labeled/accessible inputs.
- One unit test in `tests/budgetValidator.test.ts` (budget rule + BHK requirement).

Skipped :
- admin login.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

