# Link Shortener Dashboard App

Minimal manual scaffold for the Ralph benchmark app defined by the root-level PRD.

## Stack

- Next.js App Router
- TypeScript
- SQLite
- Drizzle ORM
- Zod
- Vitest
- Playwright

## Install

```bash
npm install
```

## Local Development

```bash
npm run dev
```

The app runs at `http://localhost:3000`.

## Quality Commands

```bash
npm run build
npm run typecheck
npm run lint
npm run test
```

## Playwright

Install the browser once on a new machine:

```bash
npx playwright install chromium
```

Run end-to-end tests:

```bash
npm run test:e2e
```

## Database

The local SQLite file lives at `drizzle/local.db`.

Generate migrations after schema changes:

```bash
npm run db:generate
```

Apply migrations:

```bash
npm run db:migrate
```

Seed the dummy benchmark user and starter record:

```bash
npm run db:seed
```

## Current Scope

This scaffold only includes:

- placeholder dashboard shell
- initial SQLite and Drizzle wiring
- foundation schema for users, links, and clicks
- Vitest smoke coverage
- Playwright smoke coverage

Feature work is intentionally deferred to later Ralph issue slices.
