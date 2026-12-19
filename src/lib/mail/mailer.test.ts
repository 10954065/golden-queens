import { afterEach, describe, expect, it, vi } from "vitest";
import { createMailer, isMailConfigured, type MailMessage } from "./mailer";

const message: MailMessage = {
  to: "fan@example.com",
  subject: "Confirm your subscription",
  html: "<p>Hello</p>",
  text: "Hello",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isMailConfigured", () => {
  it("requires both an API key and a sender", () => {
    expect(isMailConfigured({ nodeEnv: "production" })).toBe(false);
    expect(isMailConfigured({ apiKey: "re_123", nodeEnv: "production" })).toBe(false);
    expect(isMailConfigured({ apiKey: "re_123", from: "Club <a@b.org>", nodeEnv: "production" })).toBe(true);
  });
});

describe("createMailer", () => {
  it("logs instead of sending in development when not configured", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const fetchImpl = vi.fn();

    const result = await createMailer({ nodeEnv: "development" }, fetchImpl).send(message);

    expect(result).toEqual({ status: "logged" });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(expect.stringContaining("Confirm your subscription"));
  });

  it("reports not_configured outside development without calling the API", async () => {
    const fetchImpl = vi.fn();

    const result = await createMailer({ nodeEnv: "production" }, fetchImpl).send(message);

    expect(result).toEqual({ status: "skipped", reason: "not_configured" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("posts the Resend contract with auth, user agent and idempotency key", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ id: "email_123" }));
    const mailer = createMailer(
      { apiKey: "re_test", from: "Club <club@example.org>", nodeEnv: "production" },
      fetchImpl,
    );

    const result = await mailer.send({
      ...message,
      headers: { "List-Unsubscribe": "<https://x>" },
      idempotencyKey: "k".repeat(300),
    });

    expect(result).toEqual({ status: "sent", id: "email_123" });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer re_test");
    expect(headers["User-Agent"]).toMatch(/golden-queens/);
    expect(headers["Idempotency-Key"]).toHaveLength(256);
    expect(JSON.parse(init.body as string)).toEqual({
      from: "Club <club@example.org>",
      to: ["fan@example.com"],
      subject: message.subject,
      html: message.html,
      text: message.text,
      headers: { "List-Unsubscribe": "<https://x>" },
    });
  });

  it("returns a failure with the provider's explanation on an error status", async () => {
    const fetchImpl = vi.fn(async () => new Response("domain not verified", { status: 403 }));
    const mailer = createMailer({ apiKey: "re_test", from: "a@b.org", nodeEnv: "production" }, fetchImpl);

    const result = await mailer.send(message);

    expect(result).toEqual({ status: "failed", error: "Resend responded 403: domain not verified" });
  });

  it("treats a response without an id as a failure", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }));
    const mailer = createMailer({ apiKey: "re_test", from: "a@b.org", nodeEnv: "production" }, fetchImpl);

    expect(await mailer.send(message)).toEqual({
      status: "failed",
      error: "Resend response did not include an email id",
    });
  });

  it("converts network errors into a failure result instead of throwing", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("ECONNRESET");
    });
    const mailer = createMailer({ apiKey: "re_test", from: "a@b.org", nodeEnv: "production" }, fetchImpl);

    expect(await mailer.send(message)).toEqual({ status: "failed", error: "ECONNRESET" });
  });
});

describe("mailConfigFromEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function freshConfig() {
    vi.resetModules(); // getServerEnv caches the parsed environment per module instance
    const { mailConfigFromEnv } = await import("./mailer");
    return mailConfigFromEnv();
  }

  it("treats an unset NODE_ENV as production, so emails are never logged by accident", async () => {
    vi.stubEnv("NODE_ENV", undefined);

    expect((await freshConfig()).nodeEnv).toBe("production");
  });

  it("keeps an explicitly set NODE_ENV", async () => {
    vi.stubEnv("NODE_ENV", "development");

    expect((await freshConfig()).nodeEnv).toBe("development");
  });
});
