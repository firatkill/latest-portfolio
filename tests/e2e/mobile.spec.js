import { expect, test } from "@playwright/test";
import { arrived, noSidewaysScroll, openTour, root } from "./helpers";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

/** A finger moving up or down over the scene. */
async function swipe(page, fromY, toY) {
  await page.evaluate(
    ([from, to]) => {
      const target = document.querySelector(".t-canvas");
      const touch = (y) => new Touch({ identifier: 1, target, clientX: 195, clientY: y });
      target.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [touch(from)], changedTouches: [touch(from)] }));
      target.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [touch(to)] }));
    },
    [fromY, toY],
  );
}

test.describe("on a phone", () => {
  test("the first screen shows the headline and the way in without scrolling", async ({ page }) => {
    await openTour(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Take the 2-minute tour" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("group", { name: "Version" }).getByRole("link", { name: /Plain/ })).toBeInViewport({ ratio: 1 });
    expect(await noSidewaysScroll(page)).toBe(true);
    await arrived(page, 0);
  });

  test("the arrows at the bottom step through the stops", async ({ page }) => {
    await openTour(page);
    await expect(page.getByRole("button", { name: "Previous stop" })).toBeDisabled();
    await page.getByRole("button", { name: "Next stop" }).click();
    await expect(page.getByRole("heading", { name: "Legal research assistant" })).toBeInViewport({ ratio: 1 });
    await page.getByRole("button", { name: "Next stop" }).click();
    await expect(page.getByRole("heading", { name: "Recruiting platform" })).toBeVisible();
    await page.getByRole("button", { name: "Previous stop" }).click();
    await expect(root(page)).toHaveAttribute("data-stop", "1");
    expect(await noSidewaysScroll(page)).toBe(true);
  });

  test("the last stop disables the forward arrow", async ({ page }) => {
    await openTour(page, "#summary");
    await expect(page.getByRole("button", { name: "Next stop" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Previous stop" })).toBeEnabled();
  });

  test("swiping up over the scene moves on, swiping down goes back", async ({ page }) => {
    await openTour(page);
    await swipe(page, 300, 120);
    await expect(root(page)).toHaveAttribute("data-stop", "1");
    await swipe(page, 120, 300);
    await expect(root(page)).toHaveAttribute("data-stop", "0");
    // A small movement is a tap, not a swipe.
    await swipe(page, 200, 180);
    await expect(root(page)).toHaveAttribute("data-stop", "0");
  });

  test("the auction card is reachable by scrolling the text and still works", async ({ page }) => {
    await openTour(page, "#auctions");
    const bid = page.getByRole("button", { name: /Place a bid/ });
    await bid.scrollIntoViewIfNeeded();
    await expect(bid).toBeInViewport({ ratio: 1 });
    await bid.click();
    await expect(page.getByTestId("bid-amount")).toHaveText("$3,300");
    expect(await noSidewaysScroll(page)).toBe(true);
  });

  test("the summary card for recruiters is part of the text on a phone", async ({ page }) => {
    await openTour(page, "#summary");
    const card = page.getByRole("complementary").filter({ hasText: "For recruiters" });
    await card.scrollIntoViewIfNeeded();
    await expect(card.getByText("Full-stack developer", { exact: true })).toBeInViewport();
  });

  test("the plain version fits the screen and keeps the switch in reach", async ({ page }) => {
    await page.goto("/plain");
    expect(await noSidewaysScroll(page)).toBe(true);
    await expect(page.getByRole("group", { name: "Version" }).getByRole("link", { name: "3D tour" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Take the 2-minute 3D tour" })).toBeVisible();
  });
});
