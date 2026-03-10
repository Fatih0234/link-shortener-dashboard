# Link Shortener Dashboard

A full-stack link shortener dashboard built with Next.js, Drizzle ORM (SQLite), and Tailwind CSS.

Features:
- **Dashboard** — paginated table of short links with search and status filter (active / expired / deleted)
- **Create / Edit links** — destination URL, optional custom slug, title, expiry date, and comma-separated tags
- **Soft delete** — confirmation dialog; deleted links are preserved for audit purposes
- **Redirect engine** — `/{slug}` records a click event and redirects; expired/deleted slugs return a not-found page
- **Analytics** — per-link page showing total clicks, recent-7-day count, last-clicked timestamp, and click history table

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | SQLite via Drizzle ORM (better-sqlite3) |
| Styling | Tailwind CSS v4 |
| Validation | Zod |
| Unit tests | Vitest |
| E2E tests | Playwright (Chromium) |

---

## Getting started

```bash
cd app
npm install

# Set up the database (run once, or after schema changes)
npm run db:generate   # generate Drizzle migration files
npm run db:migrate    # apply migrations to drizzle/local.db
npm run db:seed       # insert demo user, links, tags, and click events
```

Then start the dev server:

```bash
npm run dev           # http://localhost:3000
```

The app uses a hardcoded demo user (`demo-user`) — no authentication required.

---

## All commands

```bash
# Development
npm run dev           # Next.js dev server (port 3000)
npm run build         # production build
npm run start         # run production build

# Code quality
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint

# Tests
npm run test          # Vitest unit/integration tests
npm run test:e2e      # Playwright E2E tests (starts dev server automatically)

# Database
npm run db:generate   # generate migration files from schema changes
npm run db:migrate    # apply pending migrations
npm run db:seed       # seed demo data (idempotent)
```

---

## Project layout

```
app/
├── src/
│   ├── app/
│   │   ├── page.tsx               # Dashboard (/)
│   │   ├── [slug]/page.tsx        # Redirect engine
│   │   ├── links/
│   │   │   ├── new/page.tsx       # Create link form
│   │   │   └── [id]/
│   │   │       ├── edit/          # Edit link form
│   │   │       └── analytics/    # Per-link analytics
│   │   └── api/links/             # REST API route handlers
│   ├── components/                # LinksTable, LinkForm, …
│   ├── db/                        # Drizzle client + schema
│   └── lib/                       # slug generator, Zod schemas, constants
├── scripts/
│   ├── seed.ts                    # Seed demo data
│   └── reset-db.ts               # Wipe + re-seed (used by Playwright globalSetup)
└── tests/
    ├── e2e/                       # Playwright specs
    └── global-setup.ts           # Resets DB before each E2E suite run
```

---

## Benchmark context

This repository was produced by the [Ralph](https://github.com/your-org/ralph) agent benchmark.
`link-shortener-dashboard-prd.md` is the source-of-truth PRD used to drive implementation.

---

## GitHub-driven Ralph workflow

The original benchmark run was a one-shot Ralph prompt run. For follow-up work, use GitHub issues as the task source instead.

### Connect the local repo to GitHub

```bash
git remote add origin https://github.com/Fatih0234/link-shortener-dashboard.git
git push -u origin main
```

### Seed the remaining issue backlog

```bash
chmod +x scripts/gh-seed-remaining-issues.sh scripts/gh-ralph-run-issue.sh
scripts/gh-seed-remaining-issues.sh
```

### Run Ralph against a single GitHub issue

```bash
scripts/gh-ralph-run-issue.sh <issue-number>
```

What this does:

- fetches the GitHub issue body with `gh issue view`
- generates an issue-specific Ralph prompt
- enables `COPILOT_ALLOW_ALL=true`
- runs Ralph only for that issue instead of the full PRD backlog