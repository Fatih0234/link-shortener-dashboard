# Ralph Agent Scratchpad

## Iteration 1 - 2026-03-10

### Context
Building a full-stack link shortener dashboard per the PRD in `link-shortener-dashboard-prd.md`.

### Current Scaffold State
- Next.js app with Tailwind, TypeScript, Drizzle ORM (SQLite), Vitest, Playwright
- Schema has: `users`, `links`, `clicks` tables
- Missing: `tags` support in schema (many-to-many)
- Only placeholder page.tsx with no product features
- Only smoke tests
- Playwright test checks for placeholder heading

### Plan
Break the PRD into these slices in priority order:

1. **Schema + Tags + Core API Routes** (THIS ITERATION)
   - Add `linkTags` junction table and `tags` table to schema
   - Generate migrations + run them
   - Update seed data with richer examples (active, expired, deleted links)
   - Create `/api/links` route: GET (list with search/filter), POST (create)
   - Create `/api/links/[id]` route: GET, PATCH (edit), DELETE (soft-delete)
   - Add slug generation utility + validation with Zod
   - Write unit tests for URL validation, slug generation, CRUD logic

2. **Dashboard UI** (next iteration)
   - Real dashboard table with data from API
   - Search input wired to API
   - Status filter
   - Delete action with confirmation
   - Edit action → modal or form page
   - Create link button → form

3. **Redirect Engine**
   - `/{slug}` route (catch-all before dashboard)
   - Click recording on redirect
   - Not-found / expired / deleted pages

4. **Analytics Page**
   - `/links/[id]/analytics` page
   - Total clicks, recent clicks, last clicked

5. **Polish, E2E Tests, README**
   - Full Playwright test coverage
   - README with setup/commands

### Architecture Decisions
- Tags: Use separate `tags` table + `linkTags` junction table for clean many-to-many
- API: Next.js App Router server actions + API route handlers
- Slug generation: nanoid-style 6-8 char random alphanumeric
- Validation: Zod schemas shared between client and server
- No real auth: `DEMO_USER_ID = "demo-user"` hardcoded everywhere
- Redirect route: Use Next.js middleware or a catch-all page.tsx with redirect()

### Key Notes
- The schema doesn't have tags yet — need to add before migrations
- Need to import schema in db/client.ts for drizzle to type properly
- The `drizzle/local.db` file exists already — need to run fresh migrations

## Iteration 2 - 2026-03-10

### Completed: API CRUD routes (task-1773113310-bd2a)
- GET/POST /api/links with search, status filter, pagination
- GET/PATCH/DELETE /api/links/[id] with soft-delete
- Zod schemas in src/lib/validations.ts
- Slug generator in src/lib/slug.ts
- 18 unit tests pass, build clean

### Next: Dashboard UI (task-1773113310-cfc3)
- Real data table connected to GET /api/links
- Search input, status filter
- Delete action, edit action, create button

