import { expect, test } from "@playwright/test";
import { openTour, root } from "./helpers";

const storedView = (page) => page.evaluate(() => localStorage.getItem("fk-view"));

test.describe("choosing between the tour and the plain version", () => {
  test("a first visit gets the tour and nothing is remembered yet", async ({ page }) => {
    await openTour(page);
    await expect(page).toHaveURL(/\/$/);
    expect(await storedView(page)).toBeNull();
    await expect(page.getByRole("group", { name: "Version" }).getByRole("link", { name: "3D tour" })).toHaveAttribute("aria-current", "page");
  });

  test("the switch in the header opens the plain version", async ({ page }) => {
    await openTour(page);
    await page.getByRole("group", { name: "Version" }).getByRole("link", { name: /Plain/ }).click();
    await expect(page).toHaveURL(/\/plain$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/I build SaaS products/);
    await expect(page.getByText("You are reading the plain version")).toBeVisible();
    await expect(page.getByRole("group", { name: "Version" }).getByRole("link", { name: /Plain/ })).toHaveAttribute("aria-current", "page");
    expect(await storedView(page)).toBe("plain");
  });

  test("the shortcut on the first screen opens the plain version too", async ({ page }) => {
    await openTour(page);
    await page.getByRole("link", { name: "No time? Read the plain version" }).click();
    await expect(page).toHaveURL(/\/plain$/);
  });

  test("someone who chose the plain version gets it again on the next visit", async ({ page }) => {
    await openTour(page);
    await page.getByRole("link", { name: "No time? Read the plain version" }).click();
    await expect(page).toHaveURL(/\/plain$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/plain$/);
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
  });

  test("the banner on the plain version leads back to the tour, and that sticks", async ({ page }) => {
    await page.goto("/plain");
    await page.getByRole("link", { name: "No time? Read the plain version" }).or(page.getByRole("link", { name: "Take the 2-minute 3D tour" })).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(root(page)).toHaveAttribute("data-scene", "ready", { timeout: 15_000 });
    expect(await storedView(page)).toBe("tour");
    await page.reload();
    await expect(page).toHaveURL(/\/$/);
    await expect(root(page)).toBeVisible();
  });

  test("a link to a stop opens the tour even for someone who prefers plain", async ({ page }) => {
    await page.goto("/plain");
    await page.evaluate(() => localStorage.setItem("fk-view", "plain"));
    await page.goto("/#auctions");
    await expect(page).toHaveURL(/#auctions$/);
    await expect(page.getByRole("heading", { name: "Auction marketplace" })).toBeVisible();
  });

  test("the summary's link to the plain version works", async ({ page }) => {
    await openTour(page, "#summary");
    await page.locator(".t-more").getByRole("link", { name: "plain version" }).click();
    await expect(page).toHaveURL(/\/plain$/);
  });

  test("a browser without WebGL is sent to the plain version, without remembering it", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContext(type, ...rest) {
        return /webgl/i.test(type) ? null : original.call(this, type, ...rest);
      };
    });
    await page.goto("/");
    // The scene's code has to load and fail first.
    await expect(page).toHaveURL(/\/plain$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
    expect(await storedView(page)).toBeNull();
  });
});
