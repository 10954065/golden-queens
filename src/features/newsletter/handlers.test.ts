import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { newsletterSubscribers, rateLimits } from "@/db/schema";
import type { MailMessage, MailResult, Mailer } from "@/lib/mail/mailer";
import { createTestDb, type TestDatabase } from "@/test/db";
import { SIGNUP_EMAIL_LIMIT, SIGNUP_IP_LIMIT, processConfirmation, processSignup, processUnsubscribe } from "./handlers";
import { signUnsubscribe } from "./links";

const SECRET = "test-secret-that-is-long-enough-for-hkdf-000";
const SITE = new URL("https://goldenqueens.example");
const now = new Date("2026-12-18T12:00:00Z");

let testDb: TestDatabase;

function fakeMailer(result: MailResult = { status: "sent", id: "email_1" }) {
  const sent: MailMessage[] = [];
  const mailer: Mailer = {
    send: vi.fn(async (message: MailMessage) => {
      sent.push(message);
      return result;
    }),
  };
  return { mailer, sent };
}

function deps(mailer: Mailer, clientIp: string | null = "203.0.113.7") {
  return { db: testDb.db, secret: SECRET, siteUrl: SITE, mailer, clientIp, now };
}

function tokenFrom(message: MailMessage | undefined): string {
  const match = message?.text.match(/token=([\w-]+)/);
  if (!match?.[1]) throw new Error("no confirmation link in email");
  return match[1];
}

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(newsletterSubscribers);
  await testDb.db.delete(rateLimits);
  vi.restoreAllMocks();
});

describe("processSignup", () => {
  it("stores a pending subscriber and emails a working confirmation link", async () => {
    const { mailer, sent } = fakeMailer();

    const result = await processSignup(deps(mailer), { email: "fan@example.com", firstName: "Ama", consent: true });

    expect(result).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("fan@example.com");
    expect(sent[0]?.idempotencyKey).toMatch(/^newsletter-confirm:/);
    const [row] = await testDb.db.select().from(newsletterSubscribers);
    expect(row?.status).toBe("pending");
    expect(row?.ipHash).not.toContain("203.0.113.7");
    expect(row?.source).toBe("website");
    expect(tokenFrom(sent[0])).toHaveLength(43);
  });

  it("without a client IP, limits by address only instead of pooling unknown clients", async () => {
    const { mailer } = fakeMailer();

    for (let i = 0; i < SIGNUP_IP_LIMIT.limit + 2; i += 1) {
      const result = await processSignup(deps(mailer, null), { email: `fan${i}@example.com`, consent: true });
      expect(result).toEqual({ ok: true });
    }
    const keys = await testDb.db.select({ key: rateLimits.key }).from(rateLimits);
    expect(keys.every(({ key }) => key.startsWith(`${SIGNUP_EMAIL_LIMIT.action}:`))).toBe(true);
    const [row] = await testDb.db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, "fan0@example.com"));
    expect(row?.ipHash).toBeNull();

    for (let i = 0; i < SIGNUP_EMAIL_LIMIT.limit; i += 1) {
      await processSignup(deps(mailer, null), { email: "same@example.com", consent: true });
    }
    const blocked = await processSignup(deps(mailer, null), { email: "same@example.com", consent: true });
    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("responds identically for an already-confirmed address without emailing it", async () => {
    const { mailer, sent } = fakeMailer();
    await processSignup(deps(mailer), { email: "fan@example.com", consent: true });
    await processConfirmation(deps(mailer), tokenFrom(sent[0]));
    sent.length = 0;

    const result = await processSignup(deps(mailer), { email: "fan@example.com", consent: true });

    expect(result).toEqual({ ok: true });
    expect(sent).toHaveLength(0);
  });

  it("limits repeated sign-ups for one address", async () => {
    const { mailer } = fakeMailer();
    const input = { email: "fan@example.com", consent: true as const };
    for (let i = 0; i < SIGNUP_EMAIL_LIMIT.limit; i += 1) {
      expect(await processSignup(deps(mailer, `198.51.100.${i}`), input)).toEqual({ ok: true });
    }

    expect(await processSignup(deps(mailer, "198.51.100.99"), input)).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("limits sign-ups from one network", async () => {
    const { mailer } = fakeMailer();
    for (let i = 0; i < SIGNUP_IP_LIMIT.limit; i += 1) {
      await processSignup(deps(mailer), { email: `fan${i}@example.com`, consent: true });
    }

    expect(await processSignup(deps(mailer), { email: "late@example.com", consent: true })).toEqual({
      ok: false,
      reason: "rate_limited",
    });
  });

  it("reports mail_unavailable honestly when the email cannot be sent", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { mailer } = fakeMailer({ status: "skipped", reason: "not_configured" });

    expect(await processSignup(deps(mailer), { email: "fan@example.com", consent: true })).toEqual({
      ok: false,
      reason: "mail_unavailable",
    });
  });

  it("treats a logged development email as delivered", async () => {
    const { mailer } = fakeMailer({ status: "logged" });

    expect(await processSignup(deps(mailer), { email: "fan@example.com", consent: true })).toEqual({ ok: true });
  });
});

describe("processConfirmation", () => {
  it("confirms the subscriber and sends a welcome email with one-click unsubscribe", async () => {
    const { mailer, sent } = fakeMailer();
    await processSignup(deps(mailer), { email: "fan@example.com", consent: true });

    const result = await processConfirmation(deps(mailer), tokenFrom(sent[0]));

    expect(result).toBe("confirmed");
    expect(sent[1]?.subject).toMatch(/welcome/i);
    expect(sent[1]?.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    const [row] = await testDb.db.select().from(newsletterSubscribers);
    expect(row?.status).toBe("confirmed");
  });

  it("still confirms when the welcome email fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const ok = fakeMailer();
    await processSignup(deps(ok.mailer), { email: "fan@example.com", consent: true });
    const failing = fakeMailer({ status: "failed", error: "boom" });

    expect(await processConfirmation(deps(failing.mailer), tokenFrom(ok.sent[0]))).toBe("confirmed");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("welcome email not sent"));
  });

  it("returns invalid for an unknown token", async () => {
    const { mailer } = fakeMailer();

    expect(await processConfirmation(deps(mailer), "nope")).toBe("invalid");
  });
});

describe("processUnsubscribe", () => {
  it("unsubscribes with a valid signature and rejects a forged one", async () => {
    const { mailer, sent } = fakeMailer();
    await processSignup(deps(mailer), { email: "fan@example.com", consent: true });
    const [row] = await testDb.db.select().from(newsletterSubscribers);
    if (!row) throw new Error("subscriber missing");

    expect(await processUnsubscribe(deps(mailer), row.id, "forged")).toBe("invalid");
    expect(await processUnsubscribe(deps(mailer), row.id, signUnsubscribe(SECRET, row.id))).toBe("unsubscribed");

    const [after] = await testDb.db
      .select({ status: newsletterSubscribers.status })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.id, row.id));
    expect(after?.status).toBe("unsubscribed");
    expect(sent).toHaveLength(1);
  });

  it("returns invalid for a correctly signed but unknown subscriber", async () => {
    const { mailer } = fakeMailer();
    const id = "00000000-0000-4000-8000-000000000000";

    expect(await processUnsubscribe(deps(mailer), id, signUnsubscribe(SECRET, id))).toBe("invalid");
  });
});
