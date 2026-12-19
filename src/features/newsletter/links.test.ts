import { describe, expect, it } from "vitest";
import { confirmationEmail, welcomeEmail } from "./emails";
import {
  buildConfirmUrl,
  buildOneClickUnsubscribeUrl,
  buildUnsubscribeUrl,
  signUnsubscribe,
  verifyUnsubscribe,
} from "./links";

const SECRET = "test-secret-that-is-long-enough-for-hkdf-000";
const SITE = new URL("https://goldenqueens.example");
const ID = "6f1c2d3e-4b5a-4c6d-8e7f-90a1b2c3d4e5";

describe("unsubscribe signatures", () => {
  it("verifies its own signature and rejects tampering", () => {
    const sig = signUnsubscribe(SECRET, ID);

    expect(verifyUnsubscribe(SECRET, ID, sig)).toBe(true);
    expect(verifyUnsubscribe(SECRET, "00000000-0000-4000-8000-000000000000", sig)).toBe(false);
    expect(verifyUnsubscribe(`${SECRET}x`, ID, sig)).toBe(false);
    expect(verifyUnsubscribe(SECRET, ID, "")).toBe(false);
    expect(verifyUnsubscribe(SECRET, "", sig)).toBe(false);
  });
});

describe("link builders", () => {
  it("builds absolute confirm and unsubscribe URLs on the site origin", () => {
    const confirm = new URL(buildConfirmUrl(SITE, "tok-123"));
    const page = new URL(buildUnsubscribeUrl(SITE, SECRET, ID));
    const oneClick = new URL(buildOneClickUnsubscribeUrl(SITE, SECRET, ID));

    expect(confirm.href).toBe("https://goldenqueens.example/newsletter/confirm?token=tok-123");
    expect(page.pathname).toBe("/newsletter/unsubscribe");
    expect(oneClick.pathname).toBe("/api/newsletter/unsubscribe");
    expect(page.searchParams.get("id")).toBe(ID);
    expect(verifyUnsubscribe(SECRET, ID, page.searchParams.get("sig") ?? "")).toBe(true);
  });
});

describe("newsletter emails", () => {
  it("personalises the confirmation email safely", () => {
    const email = confirmationEmail({ firstName: "<b>Ama</b>", confirmUrl: "https://x.example/c?token=1" });

    expect(email.subject).toMatch(/confirm/i);
    expect(email.html).toContain("Hello &lt;b&gt;Ama&lt;/b&gt;,");
    expect(email.text).toContain("https://x.example/c?token=1");
  });

  it("adds one-click List-Unsubscribe headers to the welcome email", () => {
    const email = welcomeEmail({
      unsubscribeUrl: "https://x.example/u",
      oneClickUnsubscribeUrl: "https://x.example/api/u",
      siteUrl: "https://x.example/",
    });

    expect(email.text).toContain("Hello,");
    expect(email.headers).toEqual({
      "List-Unsubscribe": "<https://x.example/api/u>",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    });
  });
});
