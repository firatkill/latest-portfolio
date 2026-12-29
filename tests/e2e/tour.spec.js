import { expect, test } from "@playwright/test";
import { arrived, openTour, root, stats, watchErrors } from "./helpers";

const STOP_TITLES = [
  "I build SaaS products with AI in them, from the database to the deploy.",
  "Legal research assistant",
  "Recruiting platform",
  "Auction marketplace",
  "Support knowledge base",
  "Those were four of 10+ products. Want to talk?",
];

test.describe("3D tour", () => {
  test("the home page opens on the tour, with the headline readable before the scene", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: STOP_TITLES[0] })).toBeVisible();
    await expect(page).toHaveTitle(/Fırat Kıl/);
    await expect(root(page)).toHaveAttribute("data-stop", "0");
    await expect(page.getByRole("button", { name: "Take the 2-minute tour" })).toBeVisible();
  });

  test("the scene really draws: many triangles, and pixels of more than one colour", async ({ page }) => {
    await openTour(page);
    await arrived(page, 0);
    const s = await stats(page);
    expect(s.triangles).toBeGreaterThan(3000);
    expect(s.frames).toBeGreaterThan(1);

    // Copy the WebGL canvas right after a frame and count what was painted.
    const painted = await page.evaluate(
      () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => {
            const source = document.querySelector(".t-canvas");
            const copy = document.createElement("canvas");
            copy.width = 200;
            copy.height = 120;
            const ctx = copy.getContext("2d");
            ctx.drawImage(source, 0, 0, copy.width, copy.height);
            const { data } = ctx.getImageData(0, 0, copy.width, copy.height);
            const colours = new Set();
            let opaque = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (data[i + 3] > 200) opaque += 1;
              colours.add(`${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`);
            }
            resolve({ opaque, colours: colours.size });
          });
        }),
    );
    expect(painted.opaque).toBeGreaterThan(500);
    expect(painted.colours).toBeGreaterThan(8);
  });

  test("the start button drives to the first product and updates the address", async ({ page }) => {
    await openTour(page);
    await page.getByRole("button", { name: "Take the 2-minute tour" }).click();
    await expect(page.getByRole("heading", { name: STOP_TITLES[1] })).toBeVisible();
    await expect(page).toHaveURL(/#legal$/);
    await expect(page.locator(".t-stop:visible").getByText("Lead web developer", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: STOP_TITLES[1] })).toBeFocused();
    await arrived(page, 1);
    expect((await stats(page)).travelled).toBeGreaterThan(0);
  });

  test("Next and Back walk through every stop, one visible at a time", async ({ page }) => {
    const errors = watchErrors(page);
    await openTour(page);
    await page.getByRole("button", { name: "Take the 2-minute tour" }).click();
    for (let stop = 1; stop <= 4; stop++) {
      await expect(page.getByRole("heading", { name: STOP_TITLES[stop] })).toBeVisible();
      await expect(page.locator(".t-stop:visible")).toHaveCount(1);
      await expect(page.getByRole("complementary").filter({ hasText: "What moves here" })).toBeVisible();
      await page.locator(".t-stop:visible").getByRole("button", { name: /^(Next|Finish)/ }).click();
    }
    await expect(page.getByRole("heading", { name: STOP_TITLES[5] })).toBeVisible();
    await expect(page).toHaveURL(/#summary$/);
    await arrived(page, 5);

    // And one step back.
    await page.getByRole("button", { name: "04 Support" }).click();
    await page.locator(".t-stop:visible").getByRole("button", { name: "Back" }).click();
    await expect(page.getByRole("heading", { name: STOP_TITLES[3] })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("arrow keys, Home and End move between stops", async ({ page }) => {
    await openTour(page);
    await page.keyboard.press("ArrowDown");
    await expect(root(page)).toHaveAttribute("data-stop", "1");
    await page.keyboard.press("ArrowRight");
    await expect(root(page)).toHaveAttribute("data-stop", "2");
    await page.keyboard.press("ArrowUp");
    await expect(root(page)).toHaveAttribute("data-stop", "1");
    await page.keyboard.press("End");
    await expect(root(page)).toHaveAttribute("data-stop", "5");
    await page.keyboard.press("ArrowDown"); // already at the end
    await expect(root(page)).toHaveAttribute("data-stop", "5");
    await page.keyboard.press("Home");
    await expect(root(page)).toHaveAttribute("data-stop", "0");
    await expect(page).toHaveURL(/\/$/);
  });

  test("the rail jumps straight to a stop and marks it as current", async ({ page }) => {
    await openTour(page);
    await page.getByRole("button", { name: "03 Auctions" }).click();
    await expect(page.getByRole("heading", { name: STOP_TITLES[3] })).toBeVisible();
    await expect(page.getByRole("button", { name: "03 Auctions" })).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("button", { name: "01 Legal research" })).toHaveAttribute("data-state", "done");
    await expect(page.getByRole("button", { name: "04 Support" })).toHaveAttribute("data-state", "ahead");
    await arrived(page, 3);
  });

  test("the wheel moves one stop per gesture, not one per tick", async ({ page }) => {
    await openTour(page);
    await page.mouse.move(900, 450);
    await page.mouse.wheel(0, 120);
    await page.mouse.wheel(0, 120);
    await page.mouse.wheel(0, 120);
    await expect(root(page)).toHaveAttribute("data-stop", "1");
    // A second gesture, after the first has finished.
    await page.waitForTimeout(1000);
    await page.mouse.wheel(0, 120);
    await expect(root(page)).toHaveAttribute("data-stop", "2");
    await page.waitForTimeout(1000);
    await page.mouse.wheel(0, -120);
    await expect(root(page)).toHaveAttribute("data-stop", "1");
  });

  test("a link to a stop opens the tour there", async ({ page }) => {
    await openTour(page, "#support");
    await expect(page.getByRole("heading", { name: STOP_TITLES[4] })).toBeVisible();
    await arrived(page, 4);
    await page.reload();
    await expect(page.getByRole("heading", { name: STOP_TITLES[4] })).toBeVisible();
  });

  test("changing the hash in the address bar drives to that stop", async ({ page }) => {
    await openTour(page, "#legal");
    await page.evaluate(() => {
      window.location.hash = "#summary";
    });
    await expect(page.getByRole("heading", { name: STOP_TITLES[5] })).toBeVisible();
    await page.evaluate(() => {
      window.location.hash = "#not-a-stop";
    });
    await expect(page.getByRole("heading", { name: STOP_TITLES[0] })).toBeVisible();
  });

  test("the summary gives a recruiter the facts and a way to get in touch", async ({ page }) => {
    await openTour(page, "#summary");
    const card = page.getByRole("complementary").filter({ hasText: "For recruiters" });
    await expect(card).toBeVisible();
    for (const text of ["Full-stack and AI engineer", "6 years of hands-on work", "Vizio AI, an AI product studio, Sep 2025 to Nov 2026"]) {
      await expect(card.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Email me" })).toHaveAttribute("href", /^mailto:/);
    await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", /linkedin\.com/);
    await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", /github\.com/);
  });

  test("with reduced motion the tour jumps to each stop instead of driving", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTour(page);
    await page.getByRole("button", { name: "04 Support" }).click();
    // No journey to wait for: the default short wait is enough.
    await expect(root(page)).toHaveAttribute("data-settled", "4");
    const first = (await stats(page)).travelled;
    await page.getByRole("button", { name: "Summary", exact: true }).click();
    await expect(root(page)).toHaveAttribute("data-settled", "5");
    expect((await stats(page)).travelled).toBeGreaterThan(first);
  });

  test("every button on every stop has a name", async ({ page }) => {
    await openTour(page);
    for (let stop = 0; stop <= 5; stop++) {
      if (stop > 0) await page.keyboard.press("ArrowDown");
      await expect(root(page)).toHaveAttribute("data-stop", String(stop));
      const unnamed = await page.evaluate(() =>
        [...document.querySelectorAll(".t-root button, .t-root a")]
          .filter((el) => el.offsetParent !== null)
          .filter((el) => !(el.getAttribute("aria-label") || el.textContent).trim()).length,
      );
      expect(unnamed).toBe(0);
    }
  });

  test("in a short window the recruiter card stays above the row of stops", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 640 });
    await openTour(page, "#summary");
    const card = await page.getByRole("complementary").filter({ hasText: "For recruiters" }).boundingBox();
    const rail = await page.locator(".t-rail").boundingBox();
    expect(card.y + card.height).toBeLessThanOrEqual(rail.y);
  });

  test("a short, wide window still shows the way forward without scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 640 });
    await openTour(page, "#recruiting");
    await expect(page.getByRole("button", { name: "Next: Auctions" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("heading", { name: STOP_TITLES[2] })).toBeInViewport({ ratio: 1 });
  });
});

test.describe("auction card", () => {
  test("a bid raises the price and names the visitor as leader", async ({ page }) => {
    await openTour(page, "#auctions");
    await expect(page.getByTestId("bid-amount")).toHaveText("$3,250");
    await expect(page.getByTestId("bid-leader")).toHaveText("Bidder ··27");
    await page.getByRole("button", { name: /Place a bid/ }).click();
    await expect(page.getByTestId("bid-amount")).toHaveText("$3,300");
    await expect(page.getByTestId("bid-leader")).toHaveText("You");
    await expect(page.getByRole("status").filter({ hasText: "Bid accepted" })).toBeVisible();
  });

  test("a bid in the last five seconds pushes the clock back by thirty", async ({ page }) => {
    await openTour(page, "#auctions");
    // The clock counts real seconds down from 0:12.
    await expect(page.getByTestId("bid-clock")).toHaveText("0:04", { timeout: 15_000 });
    await page.getByRole("button", { name: /Place a bid/ }).click();
    await expect(page.getByTestId("bid-clock")).toHaveText(/^0:3[234]$/);
    await expect(page.getByRole("status").filter({ hasText: "Closing moved back by 30 seconds" })).toBeVisible();
  });

  test("the lot closes at zero and can be run again", async ({ page }) => {
    await openTour(page, "#auctions");
    // Twelve real seconds until the lot closes.
    await expect(page.getByRole("status").filter({ hasText: "Sold to Bidder" })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("bid-clock")).toHaveText("0:00");
    await page.getByRole("button", { name: "Run it again" }).click();
    await expect(page.getByTestId("bid-clock")).toHaveText(/^0:1[12]$/);
    await expect(page.getByTestId("bid-amount")).toHaveText("$3,250");
  });

  test("the clock only runs while the auction stop is on screen", async ({ page }) => {
    await openTour(page);
    await page.waitForTimeout(3000);
    await page.getByRole("button", { name: "03 Auctions" }).click();
    await expect(page.getByTestId("bid-clock")).toHaveText(/^0:1[12]$/);
  });
});
