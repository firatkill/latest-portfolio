import { expect } from "@playwright/test";

export const root = (page) => page.locator(".t-root");

/** Opens the tour and waits until the 3D scene has started. */
export async function openTour(page, hash = "") {
  await page.goto(`/${hash}`);
  // The scene's code is loaded after the text, then has to build the world.
  await expect(root(page)).toHaveAttribute("data-scene", "ready", { timeout: 15_000 });
}

/** Waits for the request and the camera to arrive at a stop. */
export async function arrived(page, stop) {
  await expect(root(page)).toHaveAttribute("data-stop", String(stop));
  // Driving between stops is a real animation of a few seconds.
  await expect(root(page)).toHaveAttribute("data-settled", String(stop), { timeout: 12_000 });
}

export const stats = (page) => page.evaluate(() => window.__tour.stats());

/** Collects anything the page logs as an error, to assert on at the end. */
export function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

export const noSidewaysScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
