import { expect, test } from "@playwright/test";

test("renders the placeholder dashboard shell", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Link Shortener Dashboard" }),
  ).toBeVisible();

  await expect(page.getByText("Dashboard Placeholder")).toBeVisible();
});