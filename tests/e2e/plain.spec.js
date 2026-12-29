import { expect, test } from "@playwright/test";
import { noSidewaysScroll, watchErrors } from "./helpers";

test.describe("plain version", () => {
  test("has every section of the old single page", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/plain");
    await expect(page).toHaveTitle(/Plain version/);
    for (const name of ["Selected work", "More projects", "Experience"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    for (const name of ["Legal research assistant", "Recruiting platform", "Auction marketplace", "Support knowledge base"]) {
      await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
    }
    await expect(page.getByRole("img", { name: "Fırat Kıl" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Email me" })).toHaveAttribute("href", /^mailto:/);
    expect(errors).toEqual([]);
  });

  test("lists the other client products, grouped, without naming them", async ({ page }) => {
    await page.goto("/plain");
    for (const name of ["Client products", "Freelance and open source"]) {
      await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
    }
    for (const name of ["Ductwork takeoff and quoting", "Vendor risk and compliance", "Training credential platform", "Relocation guide"]) {
      await expect(page.getByRole("heading", { level: 4, name })).toBeVisible();
    }
    // Client products carry no names or links; freelance work does.
    await expect(page.locator(".more-group").first().getByRole("link")).toHaveCount(0);
    await expect(page.locator(".project").getByRole("link")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "verdeymm.com" })).toHaveAttribute("href", "https://verdeymm.com");
    await expect(page.getByText("Sep 2025 – Nov 2026")).toBeVisible();
    await expect(page.getByText(/sole developer/i)).toHaveCount(0);
  });

  test("does not load the 3D scene", async ({ page }) => {
    await page.goto("/plain");
    await expect(page.locator(".t-root")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
  });

  test("section links in the header jump to their sections", async ({ page }) => {
    await page.goto("/plain");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Experience" }).click();
    await expect(page).toHaveURL(/\/plain#experience$/);
    await expect(page.getByRole("heading", { name: "Experience" })).toBeInViewport();
  });

  for (const [from, to] of [
    ["/about", /\/plain#how$/],
    ["/projects", /\/plain#work$/],
    ["/stack", /\/plain#stack$/],
    ["/contact", /\/plain#contact$/],
  ]) {
    test(`the old address ${from} still lands in the right place`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(to);
      await expect(page.getByRole("heading", { name: "Selected work" })).toBeAttached();
    });
  }

  test("the contact form confirms a sent message", async ({ page }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let received;
    // The mail endpoint is replaced, so no real email leaves the test.
    await page.route("**/api/send-mail", async (route) => {
      received = route.request().postDataJSON();
      await route.fulfill({ json: { success: true } });
    });
    await page.goto("/plain#contact");
    await page.getByLabel("Name").fill(`Test ${id}`);
    await page.getByLabel("Email").fill(`test-${id}@example.com`);
    await page.getByLabel("Message").fill(`Hello ${id}`);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Thanks, your message is on its way.")).toBeVisible();
    expect(received).toMatchObject({ senderName: `Test ${id}`, senderEmail: `test-${id}@example.com`, message: `Hello ${id}` });
    await expect(page.getByLabel("Message")).toHaveValue("");
  });

  test("the contact form shows the server's message when sending fails", async ({ page }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await page.route("**/api/send-mail", (route) =>
      route.fulfill({ status: 502, json: { success: false, message: "The message could not be sent. Please email me directly." } }),
    );
    await page.goto("/plain#contact");
    await page.getByLabel("Name").fill(`Test ${id}`);
    await page.getByLabel("Email").fill(`test-${id}@example.com`);
    await page.getByLabel("Message").fill(`Hello ${id}`);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("The message could not be sent. Please email me directly.")).toBeVisible();
    await expect(page.getByLabel("Message")).toHaveValue(`Hello ${id}`);
  });

  test("fits a desktop window without sideways scrolling", async ({ page }) => {
    await page.goto("/plain");
    expect(await noSidewaysScroll(page)).toBe(true);
  });
});
