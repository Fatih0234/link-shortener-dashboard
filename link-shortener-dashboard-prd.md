# PRD: Link Shortener Dashboard
**Purpose:** Test Ralph’s ability to plan, implement, verify, and iterate on a small full-stack app with clear feedback loops.

## 1. Overview

Build a small full-stack link shortener application with a dashboard UI.

Users can:
- create short links
- edit links
- delete links
- view link analytics
- search and filter links
- visit short URLs and be redirected

This app is intended as a **capability benchmark for Ralph**, so the project should favor:
- clear requirements
- small independently completable tasks
- strong automated verification
- minimal external dependencies
- deterministic behavior

---

## 2. Goals

The app should test whether Ralph can:

- break a product spec into small tasks
- implement backend and frontend functionality
- evolve a database schema safely
- write and maintain tests
- use browser feedback loops to verify UX
- recover from broken builds and failing tests
- make steady progress across many iterations

---

## 3. Non-Goals

To keep the benchmark focused, do **not** include:

- real authentication
- OAuth/social login
- payments
- email sending
- file uploads
- team collaboration
- realtime websockets
- external analytics providers
- AI features
- deployment/infrastructure work

Use a single dummy user for ownership where needed.

---

## 4. Target Stack

Recommended stack:

- **Framework:** Next.js
- **Language:** TypeScript
- **Database:** SQLite
- **ORM:** Drizzle ORM or Prisma
- **Validation:** Zod
- **Styling:** Tailwind CSS
- **Unit/Integration Tests:** Vitest
- **E2E Tests:** Playwright

Alternative equivalent choices are acceptable if they preserve fast feedback loops.

---

## 5. Core User Stories

### 5.1 Create a short link
As a user, I can create a new short link by providing:
- destination URL
- optional custom slug
- optional title
- optional expiration date
- optional tags

### 5.2 View all links
As a user, I can see all my links in a dashboard table.

### 5.3 Edit a link
As a user, I can edit an existing link’s:
- destination URL
- title
- expiration date
- tags

### 5.4 Delete a link
As a user, I can soft-delete a link from the dashboard.

### 5.5 Redirect from a short URL
As a visitor, when I visit a short URL, I am redirected to the destination URL if the link is active.

### 5.6 Handle expired or deleted links
As a visitor, if a link is expired or deleted, I see a friendly not-found/inactive page.

### 5.7 View analytics
As a user, I can see basic analytics for each link:
- total clicks
- recent clicks
- last clicked at

### 5.8 Search and filter
As a user, I can search links by title, slug, destination URL, or tags.

---

## 6. Functional Requirements

## 6.1 Link model

Each link must support:

- `id`
- `slug` (unique)
- `destinationUrl`
- `title` (optional)
- `createdAt`
- `updatedAt`
- `deletedAt` (nullable, for soft delete)
- `expiresAt` (nullable)
- `userId`
- tags (many-to-many or equivalent simple representation)

### Rules
- `slug` must be unique among active links
- `destinationUrl` must be a valid absolute URL
- deleted links should not redirect
- expired links should not redirect
- creation and edit forms must validate input

---

## 6.2 Click tracking

Each redirect should create a click event record with at least:

- `id`
- `linkId`
- `clickedAt`

Optional fields:
- `referer`
- `userAgent`

Analytics do not need advanced geo/IP processing.

---

## 6.3 Dashboard

The dashboard should include:

- table of links
- create link button
- search input
- filters
- edit action
- delete action
- analytics view entry point

Suggested columns:
- title
- slug
- destination URL
- clicks
- last clicked
- status
- actions

Status examples:
- active
- expired
- deleted

---

## 6.4 Create link flow

Form fields:
- destination URL (required)
- custom slug (optional)
- title (optional)
- expiration date (optional)
- tags (optional)

Behavior:
- if custom slug is omitted, generate one automatically
- generated slugs should be short and URL-safe
- validation errors must be shown inline
- after successful creation, the new link appears in the dashboard

---

## 6.5 Edit link flow

Editable fields:
- destination URL
- title
- expiration date
- tags

Slug editing is optional. If implemented, uniqueness must be enforced safely.

---

## 6.6 Delete flow

Deleting a link should:
- soft-delete it
- remove it from default dashboard results
- prevent future redirects
- preserve analytics history

Optional:
- allow viewing deleted links in a filtered state

---

## 6.7 Redirect behavior

Route format:
- `/{slug}`

Behavior:
- if slug exists and link is active, redirect to destination URL
- if slug does not exist, show not found page
- if expired, show expired/inactive page
- if deleted, show inactive page
- successful redirect should record a click event

---

## 6.8 Analytics page

Each link should have an analytics page with:

- total clicks
- recent click count
- last clicked timestamp
- simple click history list or summary

A chart is optional, not required.

---

## 6.9 Search and filters

Support:
- free-text search
- status filter
- tag filter (optional but preferred)

Search should match:
- title
- slug
- destination URL
- tags

---

## 7. UX Requirements

The UI should be clean and functional rather than highly polished.

Requirements:
- responsive layout for desktop and mobile
- obvious navigation between dashboard, create form, and analytics
- loading and empty states
- useful error messages
- confirmation for destructive actions
- keyboard-friendly forms
- accessible labels for inputs and buttons

Optional:
- dark mode

---

## 8. Dummy Auth Model

To avoid auth complexity, use a dummy user model.

Requirements:
- all links belong to a single hardcoded user
- no login screen required
- app logic should still be structured as if user ownership exists

Example:
- `userId = "demo-user"`

---

## 9. Technical Requirements

## 9.1 Type safety
- TypeScript should pass with no errors
- API contracts and form inputs should be validated with Zod or equivalent

## 9.2 Testing
The app must include automated tests for:
- URL validation
- slug generation or uniqueness behavior
- create/edit/delete link logic
- redirect behavior
- expired link handling
- analytics click recording

## 9.3 End-to-end browser testing
Playwright tests should cover:
- creating a link
- editing a link
- deleting a link
- visiting a short link and being redirected
- expired/inactive link behavior
- searching/filtering links

## 9.4 Quality gates
At minimum, the project should support:
- typecheck
- lint
- unit/integration tests
- Playwright tests

---

## 10. Acceptance Criteria

The app is complete when all of the following are true:

### Core behavior
- users can create short links
- users can view all active links in a dashboard
- users can edit links
- users can soft-delete links
- short URLs redirect correctly
- expired and deleted links do not redirect
- clicks are recorded on successful redirects
- analytics are visible for each link
- search works for common fields

### Quality
- app builds successfully
- typecheck passes
- lint passes
- automated tests pass
- Playwright tests pass

### UX
- validation errors are visible
- empty states are handled gracefully
- destructive actions are confirmed or otherwise safely handled
- main user flows work in browser without manual intervention

---

## 11. Suggested Milestones

These milestones are designed to help Ralph take small, verifiable steps.

### Milestone 1: Project foundation
- set up app structure
- configure database
- configure test runner
- configure Playwright
- create initial schema

### Milestone 2: Basic link CRUD
- link model
- create form
- dashboard list
- edit flow
- soft delete flow

### Milestone 3: Redirect engine
- slug route
- redirect logic
- not found/inactive page
- click recording

### Milestone 4: Analytics
- analytics queries
- analytics page
- dashboard click counts

### Milestone 5: Search and filtering
- search UI
- backend filtering logic
- status filters
- optional tag filters

### Milestone 6: Polish and hardening
- validation cleanup
- loading/empty/error states
- test coverage improvements
- accessibility improvements

---

## 12. Suggested Task Constraints for Ralph

To better evaluate Ralph, each iteration should aim to:
- complete exactly one small task
- update tests if needed
- run relevant checks
- leave the repo in a working state
- avoid large multi-feature changes in one step

Examples of good task granularity:
- add `expiresAt` to schema and tests
- build create-link API route
- add dashboard empty state
- record click events during redirect
- add Playwright test for creating a link

Examples of bad task granularity:
- build the whole dashboard
- implement all analytics
- finish all remaining backend work

---

## 13. Nice-to-Have Features

These are optional and should only be tackled after all core requirements pass.

- QR code generation for each short link
- copy-to-clipboard button
- bulk delete
- restore deleted links
- sortable dashboard columns
- dark mode
- simple analytics chart
- API key support for programmatic link creation
- rate limiting on create-link endpoints

---

## 14. Seed Data

Optional but recommended:
- seed the database with 3–5 example links
- include examples of active, expired, and deleted links

This helps browser tests and manual inspection.

---

## 15. Definition of Done

The project is done when:
- all core user stories are implemented
- all required acceptance criteria pass
- automated quality gates are green
- the app works end-to-end in a browser
- the codebase is maintainable enough for Ralph to continue iterating safely

---

## 16. Deliverables

Expected deliverables:
- working Next.js app
- database schema and migrations
- automated tests
- Playwright tests
- seed data or demo data
- concise README with setup and commands

---

## 17. README Requirements

The README should include:
- project overview
- stack used
- setup steps
- database setup steps
- test commands
- Playwright command
- how to run the app locally

Example commands:
- install dependencies
- run dev server
- run typecheck
- run lint
- run tests
- run Playwright

---

## 18. Final Benchmark Intent

This app is not meant to prove design taste or novelty.

It is meant to answer:

**Can Ralph take a realistic product spec, break it into small steps, implement it safely, validate it continuously, and finish with a working full-stack app?**