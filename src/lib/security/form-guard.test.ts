import { describe, expect, it } from "vitest";
import { ELAPSED_FIELD, getClientIp, HONEYPOT_FIELD, inspectSubmission } from "./form-guard";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

describe("inspectSubmission", () => {
  it("accepts a normal human submission", () => {
    expect(inspectSubmission(form({ email: "fan@example.org", [ELAPSED_FIELD]: "8200" }))).toEqual({
      suspected: false,
    });
  });

  it("flags a filled honeypot", () => {
    expect(inspectSubmission(form({ [HONEYPOT_FIELD]: "https://spam.example" }))).toEqual({
      suspected: true,
      reason: "honeypot",
    });
  });

  it("flags an implausibly fast submission", () => {
    expect(inspectSubmission(form({ [ELAPSED_FIELD]: "300" }))).toEqual({ suspected: true, reason: "too_fast" });
  });

  it("does not penalise visitors without JavaScript or with malformed timing", () => {
    expect(inspectSubmission(form({}))).toEqual({ suspected: false });
    expect(inspectSubmission(form({ [ELAPSED_FIELD]: "not-a-number" }))).toEqual({ suspected: false });
  });
});

describe("getClientIp", () => {
  it("prefers x-real-ip over a client-controllable x-forwarded-for entry", () => {
    const headers = new Headers({ "x-real-ip": "198.51.100.4", "x-forwarded-for": "6.6.6.6, 198.51.100.4" });

    expect(getClientIp(headers)).toBe("198.51.100.4");
  });

  it("falls back to the first x-forwarded-for address", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("returns null when the request carries no address, rather than a shared placeholder", () => {
    expect(getClientIp(new Headers())).toBeNull();
    expect(getClientIp(new Headers({ "x-real-ip": "  ", "x-forwarded-for": "" }))).toBeNull();
  });
});
