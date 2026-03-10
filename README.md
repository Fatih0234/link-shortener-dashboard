# Ralph Link Shortener Benchmark

This repository is a benchmark workspace for evaluating Ralph against a realistic but controlled product spec.

## Structure

- `link-shortener-dashboard-prd.md` — benchmark product requirements document
- `app/` — runnable Next.js application scaffold

## App Setup

```bash
cd app
npm install
```

## App Commands

```bash
cd app
npm run dev
npm run build
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Current Scope

The current implementation is only the manual foundation pass:

- Next.js scaffold
- SQLite and Drizzle wiring
- initial schema for users, links, and clicks
- seed entry point
- Vitest smoke test
- Playwright smoke test
- placeholder dashboard shell

Feature slices from the PRD are intentionally deferred for later Ralph runs.