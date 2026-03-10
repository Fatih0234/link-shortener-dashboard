import { expect, test } from "@playwright/test";

test("renders the seeded dashboard experience", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Link Shortener Dashboard" }),
  ).toBeVisible();

  await expect(page.getByText("Manage and track your short links.")).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search links" })).toBeVisible();
  await expect(page.getByRole("link", { name: "New link" })).toBeVisible();
  await expect(page.getByText("Example destination")).toBeVisible();
});