import { expect, test } from "@playwright/test";

// These call the real contact endpoint, which every run shares, so they run
// one at a time after everything else. None of them gets as far as sending
// mail: each is turned away, or dropped, before that.
test.describe("contact endpoint @isolated", () => {
  const id = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  test("rejects a message without a valid email address", async ({ request }) => {
    const res = await request.post("/api/send-mail", { data: { senderName: `Test ${id()}`, senderEmail: "not-an-email", message: "Hello" } });
    expect(res.status()).toBe(400);
    expect(await res.json()).toMatchObject({ success: false });
  });

  test("rejects a message with an empty name or body", async ({ request }) => {
    const email = `test-${id()}@example.com`;
    for (const data of [
      { senderName: "", senderEmail: email, message: "Hello" },
      { senderName: "Test", senderEmail: email, message: "   " },
    ]) {
      const res = await request.post("/api/send-mail", { data });
      expect(res.status()).toBe(400);
    }
  });

  test("rejects a body that is not JSON", async ({ request }) => {
    const res = await request.post("/api/send-mail", { headers: { "Content-Type": "application/json" }, data: "{nope" });
    expect(res.status()).toBe(400);
  });

  test("quietly drops a submission that fills the hidden field", async ({ request }) => {
    const res = await request.post("/api/send-mail", {
      data: { senderName: `Bot ${id()}`, senderEmail: `bot-${id()}@example.com`, message: "Buy now", company: "Spam Ltd" },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ success: true });
  });
});
