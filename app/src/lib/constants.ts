export const APP_NAME = "Link Shortener Dashboard";
export const APP_DESCRIPTION =
  "Manual benchmark scaffold for a small full-stack link shortener app.";

export const DEMO_USER_ID = "demo-user";
export const DEMO_USER_EMAIL = "demo@example.com";
export const DEMO_USER_NAME = "Demo User";

export const APP_STATUS_COPY = [
  {
    label: "Mode",
    value: "Manual Scaffold",
    detail: "Foundation only. No product features are implemented yet.",
  },
  {
    label: "Database",
    value: "SQLite + Drizzle",
    detail: "Local database wiring is ready for migrations and seed data.",
  },
  {
    label: "Verification",
    value: "Vitest + Playwright",
    detail: "Smoke tests prove the app can boot and the toolchain can run.",
  },
] as const;

export const FOUNDATION_STEPS = [
  "Add the first CRUD slice through a small GitHub issue.",
  "Wire the first server-side link query into the dashboard.",
  "Introduce redirect handling as a separate benchmark slice.",
  "Keep each Ralph run scoped to one passing slice.",
] as const;