/**
 * E2E tests for core link management flows:
 * - Dashboard filtering and search
 * - Create new link
 * - Edit existing link
 * - Delete link (soft-delete with confirmation)
 * - Analytics page
 * - Redirect engine
 */
import { expect, test } from "@playwright/test";

// ── Dashboard ────────────────────────────────────────────────────────────────

test.describe("Dashboard", () => {
  test("shows seeded links with status badges", async ({ page }) => {
    await page.goto("/");

    // Active links visible by default (default filter is "active")
    await expect(page.getByText("Next.js Docs")).toBeVisible();
    await expect(page.getByText("Drizzle ORM")).toBeVisible();
    // Status badges present in the table body (not in the hidden <select> option)
    await expect(page.locator("tbody").getByText("active").first()).toBeVisible();
  });

  test("search filters links by title", async ({ page }) => {
    await page.goto("/");

    const search = page.getByRole("searchbox", { name: "Search links" });
    await search.fill("Next.js");

    await expect(page.getByText("Next.js Docs")).toBeVisible();
    await expect(page.getByText("Drizzle ORM")).not.toBeVisible();
  });

  test("search filters links by slug", async ({ page }) => {
    await page.goto("/");

    const search = page.getByRole("searchbox", { name: "Search links" });
    await search.fill("drizzle");

    await expect(page.getByText("Drizzle ORM")).toBeVisible();
    await expect(page.getByText("Next.js Docs")).not.toBeVisible();
  });

  test("search filters links by tag name", async ({ page }) => {
    await page.goto("/");

    // Set status to "all" so GitHub (active-3, tagged "social") is visible
    await page.locator("#status-filter").selectOption("all");

    const search = page.getByRole("searchbox", { name: "Search links" });
    await search.fill("social");

    await expect(page.locator("tbody").getByText("GitHub", { exact: true })).toBeVisible();
    await expect(page.getByText("Next.js Docs")).not.toBeVisible();
    await expect(page.getByText("Drizzle ORM")).not.toBeVisible();
  });

  test("status filter shows only expired links", async ({ page }) => {
    await page.goto("/");

    // Status filter is a <select> element
    await page.locator("#status-filter").selectOption("expired");

    await expect(page.getByText("Old Promotion")).toBeVisible();
    await expect(page.getByText("Next.js Docs")).not.toBeVisible();
  });

  test("status filter shows only deleted links", async ({ page }) => {
    await page.goto("/");

    await page.locator("#status-filter").selectOption("deleted");

    await expect(page.getByText("Deleted Link")).toBeVisible();
    await expect(page.getByText("Next.js Docs")).not.toBeVisible();
  });

  test("status filter 'All' shows all links", async ({ page }) => {
    await page.goto("/");

    await page.locator("#status-filter").selectOption("all");

    await expect(page.getByText("Next.js Docs")).toBeVisible();
    await expect(page.getByText("Deleted Link")).toBeVisible();
    await expect(page.getByText("Old Promotion")).toBeVisible();
  });
});

// ── Create link ───────────────────────────────────────────────────────────────

test.describe("Create link", () => {
  test("navigates to new link form from dashboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "New link" }).first().click();

    await expect(page).toHaveURL("/links/new");
    await expect(
      page.getByRole("heading", { name: "Create a new link" }),
    ).toBeVisible();
  });

  test("creates a link with auto-generated slug and redirects to dashboard", async ({ page }) => {
    await page.goto("/links/new");

    await page
      .getByPlaceholder("https://example.com/long-url")
      .fill("https://playwright.dev");

    await page.getByPlaceholder("My link title").fill("Playwright Auto-Slug Link");

    await page.getByRole("button", { name: "Create link" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Playwright Auto-Slug Link")).toBeVisible();
  });

  test("creates a link with a custom slug", async ({ page }) => {
    await page.goto("/links/new");

    // Use a timestamp suffix to guarantee uniqueness across runs
    const uniqueSlug = `e2e-${Date.now()}`;
    await page
      .getByPlaceholder("https://example.com/long-url")
      .fill("https://example.com/custom");
    await page.getByPlaceholder("my-link").fill(uniqueSlug);
    await page.getByPlaceholder("My link title").fill("Custom Slug E2E");

    await page.getByRole("button", { name: "Create link" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Custom Slug E2E")).toBeVisible();
  });

  test("shows validation error for invalid URL", async ({ page }) => {
    await page.goto("/links/new");

    await page
      .getByPlaceholder("https://example.com/long-url")
      .fill("not-a-url");
    await page.getByRole("button", { name: "Create link" }).click();

    // Expect an error message for the URL field
    await expect(page.getByText(/invalid|url/i).first()).toBeVisible();
  });

  test("cancel button returns to dashboard", async ({ page }) => {
    // Navigate to dashboard first so back() has history
    await page.goto("/");
    await page.getByRole("link", { name: "New link" }).first().click();
    await expect(page).toHaveURL("/links/new");

    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page).toHaveURL("/");
  });
});

// ── Edit link ─────────────────────────────────────────────────────────────────

test.describe("Edit link", () => {
  test("opens edit page from dashboard action button", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Edit link docs" }).click();

    await expect(page).toHaveURL(/\/links\/link-active-1\/edit/);
    await expect(
      page.getByRole("heading", { name: "Edit link" }),
    ).toBeVisible();
    // Form pre-populated with destination URL
    await expect(
      page.getByPlaceholder("https://example.com/long-url"),
    ).toHaveValue("https://nextjs.org/docs");
  });

  test("saves updated title and redirects to dashboard", async ({ page }) => {
    await page.goto("/links/link-active-2/edit");

    const titleInput = page.getByPlaceholder("My link title");
    await titleInput.clear();
    await titleInput.fill("Drizzle ORM Updated");

    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Drizzle ORM Updated")).toBeVisible();
  });

  test("cancel button returns to dashboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Edit link drizzle" }).click();
    await expect(page).toHaveURL(/\/links\/link-active-2\/edit/);

    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page).toHaveURL("/");
  });
});

// ── Delete link ───────────────────────────────────────────────────────────────

test.describe("Delete link", () => {
  // Run serially: tests 2 and 3 both depend on "gh" having a delete button;
  // test 3 mutates it, so they must not interleave.
  test.describe.configure({ mode: "serial" });
  test("shows confirmation dialog before deleting", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Delete link gh" }).click();

    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Delete link?")).toBeVisible();
    await expect(page.getByText(/soft-delete/)).toBeVisible();
  });

  test("cancel dismisses the delete dialog", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Delete link gh" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    // Cancel button is inside the dialog
    await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("dialog")).not.toBeVisible();
    // GitHub link still in table
    await expect(page.getByText("GitHub").first()).toBeVisible();
  });

  test("confirms delete and link moves to deleted status", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Delete link gh" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    // Confirm delete — use dialog scope to avoid matching table delete buttons
    await page.getByRole("dialog").getByRole("button", { name: /^Delete$/ }).click();

    // Dialog should close after deletion
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // The delete button for "gh" should be gone (soft-deleted links have no delete action)
    await expect(
      page.getByRole("button", { name: "Delete link gh" }),
    ).not.toBeVisible();

    // Switch to active filter — GitHub should no longer be listed
    await page.locator("#status-filter").selectOption("active");
    await expect(page.getByText("GitHub").first()).not.toBeVisible();

    // Switch to deleted filter — GitHub should now appear
    await page.locator("#status-filter").selectOption("deleted");
    await expect(page.getByText("GitHub").first()).toBeVisible();
  });
});

// ── Analytics ────────────────────────────────────────────────────────────────

test.describe("Analytics page", () => {
  test("navigates to analytics from dashboard", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "View analytics for docs" }).click();

    await expect(page).toHaveURL("/links/link-active-1/analytics");
  });

  test("shows stat cards on analytics page", async ({ page }) => {
    await page.goto("/links/link-active-1/analytics");

    // StatCard labels (text is uppercased via CSS but DOM text is title-case)
    await expect(page.getByText("Total clicks", { exact: true })).toBeVisible();
    await expect(page.getByText(/Clicks \(last \d+d\)/)).toBeVisible();
    await expect(page.getByText("Last clicked", { exact: true })).toBeVisible();
  });

  test("shows click history table", async ({ page }) => {
    await page.goto("/links/link-active-1/analytics");

    await expect(page.getByRole("table")).toBeVisible();
  });

  test("back navigation returns to dashboard", async ({ page }) => {
    await page.goto("/links/link-active-1/analytics");

    // Use the breadcrumb Dashboard link (first one in nav)
    await page.locator("nav").getByRole("link", { name: "Dashboard" }).click();

    await expect(page).toHaveURL("/");
  });
});

// ── Redirect engine ────────────────────────────────────────────────────────────

test.describe("Redirect engine", () => {
  test("active slug redirects to destination URL", async ({ page }) => {
    await page.goto("/docs");

    await expect(page).toHaveURL("https://nextjs.org/docs");
  });

  test("unknown slug shows not-found page", async ({ page }) => {
    await page.goto("/this-slug-does-not-exist-xyz");

    await expect(
      page.getByRole("heading", { name: /not found/i }),
    ).toBeVisible();
  });

  test("deleted slug shows not-found page", async ({ page }) => {
    await page.goto("/gone");

    await expect(
      page.getByRole("heading", { name: /not found/i }),
    ).toBeVisible();
  });

  test("expired slug shows not-found page", async ({ page }) => {
    await page.goto("/old-promo");

    await expect(
      page.getByRole("heading", { name: /not found/i }),
    ).toBeVisible();
  });
});
