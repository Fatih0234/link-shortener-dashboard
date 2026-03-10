# Link Shortener Dashboard

A full-stack link shortener with a dashboard UI. Built as a Ralph benchmark app.

## Features

- Create short links with optional custom slug, title, expiry date, and tags
- Dashboard table with search, status filter, and pagination
- Edit and soft-delete links
- Redirect engine — `/{slug}` redirects to destination and records a click event
- Expired and deleted links show a friendly not-found page
- Analytics page per link (total clicks, recent clicks, last clicked, click history)
- Seed data with active, expired, and deleted examples

## Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Database:** SQLite via Drizzle ORM
- **Validation:** Zod
- **Styling:** Tailwind CSS
- **Unit/Integration Tests:** Vitest
- **E2E Tests:** Playwright

## Setup

```bash
npm install
```

### Database

Apply migrations and seed demo data:

```bash
npm run db:migrate
npm run db:seed
```

The SQLite file lives at `drizzle/local.db`.

## Running locally

```bash
npm run dev
```

App runs at <http://localhost:3000>.

## Quality commands

```bash
npm run build       # Production build
npm run typecheck   # TypeScript check (no emit)
npm run lint        # ESLint
npm run test        # Vitest unit/integration tests
```

## End-to-end tests (Playwright)

Install the browser once:

```bash
npx playwright install chromium
```

Start the dev server first, then run tests:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3100  # in one terminal
npm run test:e2e                                   # in another
```

Playwright resets and re-seeds the database automatically before each run via `globalSetup`.

## Database commands

```bash
npm run db:generate   # Generate migration files after schema changes
npm run db:migrate    # Apply pending migrations
npm run db:seed       # Insert demo user, links, tags, and click events
```

## Dummy auth

All links belong to a single hardcoded demo user (`userId = "demo-user"`). No login is required.
