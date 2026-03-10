# Ralph Benchmark: Full PRD One-Shot Run

You are working in the repository root. The application code lives in `app/`.

Your task is to implement the full benchmark defined in `link-shortener-dashboard-prd.md`.

## Source of Truth

- Read `link-shortener-dashboard-prd.md` fully before making changes.
- Treat that PRD as authoritative for scope, non-goals, milestones, quality gates, and definition of done.

## Working Style

- Break the PRD into small internal slices and complete them iteratively.
- Do not ask the human to do routine implementation work if you can do it yourself.
- Prefer incremental progress over risky large rewrites.
- Keep the existing stack direction unless the PRD allows an equivalent alternative and there is a strong implementation reason.
- The current scaffold already exists. Build on it instead of regenerating the project.

## Repository Constraints

- App code is under `app/`.
- Root-level files should only be changed when needed for Ralph workflow or top-level documentation.
- Use the existing manual scaffold as the starting point.
- Use the dummy user approach from the PRD.
- Defer optional nice-to-have features until all core requirements pass.

## Required Quality Loop

Run relevant commands inside `app/` as work progresses:

- `npm run build`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`

Use the smallest command set necessary per iteration, but before final completion ensure the full required quality gates are green.

## Completion Rules

You must continue iterating until the benchmark is substantively complete according to the PRD.

Only print `LOOP_COMPLETE` when all of the following are true:

- core user stories are implemented
- non-goals are respected
- required acceptance criteria are satisfied
- build, typecheck, lint, unit/integration tests, and Playwright tests pass
- README documentation is updated to reflect the real app setup and commands

If the benchmark is not complete, do not print `LOOP_COMPLETE`.

When the benchmark is complete, print exactly `LOOP_COMPLETE` on its own line as the final output for the run.
Do not print a sentence containing that token.
Do not continue with more iterations, more `git status` calls, or more test reruns after emitting it.
If all tasks are closed and the quality gates are green, emit `LOOP_COMPLETE` immediately.

Begin by reading `link-shortener-dashboard-prd.md`, assessing the current scaffold in `app/`, and choosing the highest-leverage missing slice.