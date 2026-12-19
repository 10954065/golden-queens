import { describe, expect, it } from "vitest";
import { parseSignupForm } from "./schema";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe("parseSignupForm", () => {
  it("normalises a valid sign-up", () => {
    const result = parseSignupForm(form({ email: "  Fan@Example.COM ", firstName: "  Ama ", consent: "on" }));

    expect(result).toEqual({ success: true, data: { email: "fan@example.com", firstName: "Ama", consent: true } });
  });

  it("treats a blank first name as absent", () => {
    const result = parseSignupForm(form({ email: "fan@example.com", firstName: "   ", consent: "on" }));

    expect(result).toEqual({
      success: true,
      data: { email: "fan@example.com", firstName: undefined, consent: true },
    });
  });

  it("requires explicit consent", () => {
    const result = parseSignupForm(form({ email: "fan@example.com" }));

    expect(result.success).toBe(false);
    if (!result.success) expect(result.fieldErrors.consent).toMatch(/confirm/i);
  });

  it("reports one clear message per invalid field", () => {
    const result = parseSignupForm(form({ email: "not-an-email", firstName: "x".repeat(81), consent: "on" }));

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.email).toMatch(/valid email/i);
      expect(result.fieldErrors.firstName).toMatch(/under 80/i);
      expect(result.fieldErrors.consent).toBeUndefined();
    }
  });

  it("rejects a missing or overlong address", () => {
    const missing = parseSignupForm(form({ consent: "on" }));
    const overlong = parseSignupForm(form({ email: `${"a".repeat(250)}@example.com`, consent: "on" }));

    expect(missing.success).toBe(false);
    expect(overlong.success).toBe(false);
    if (!missing.success) expect(missing.fieldErrors.email).toMatch(/enter your email/i);
    if (!overlong.success) expect(overlong.fieldErrors.email).toMatch(/too long/i);
  });
});
