import { describe, expect, it } from "vitest";
import { EnvValidationError, MissingEnvError, parseServerEnv, pickRequired } from "./env-schema";

describe("parseServerEnv", () => {
  it("accepts an empty environment because every integration is optional", () => {
    const env = parseServerEnv({});

    expect(env.NODE_ENV).toBe("development");
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.AUTH_SECRET).toBeUndefined();
  });

  it("treats blank values as not configured", () => {
    const env = parseServerEnv({ DATABASE_URL: "   ", RESEND_API_KEY: "" });

    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.RESEND_API_KEY).toBeUndefined();
  });

  it("accepts a complete, valid configuration", () => {
    const env = parseServerEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://goldenqueens.example",
      DATABASE_URL: "postgres://user:pass@db.internal:5432/gq",
      AUTH_SECRET: "x".repeat(48),
      RESEND_API_KEY: "re_123456789",
      MAIL_FROM: "Golden Queens SC <no-reply@goldenqueens.example>",
      CLUB_INBOX_EMAIL: "club@goldenqueens.example",
    });

    expect(env.NODE_ENV).toBe("production");
    expect(env.DATABASE_URL).toContain("postgres://");
  });

  it("rejects a non-postgres database URL with a readable message", () => {
    expect(() => parseServerEnv({ DATABASE_URL: "mysql://localhost/gq" })).toThrowError(
      /DATABASE_URL: must be a postgres:\/\/ connection URL/,
    );
  });

  it("rejects a short AUTH_SECRET and reports every invalid key at once", () => {
    try {
      parseServerEnv({ AUTH_SECRET: "too-short", CLUB_INBOX_EMAIL: "not-an-email" });
      expect.unreachable("expected validation to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(EnvValidationError);
      const keys = (error as EnvValidationError).issues.map((issue) => issue.split(":")[0]);
      expect(keys).toEqual(expect.arrayContaining(["AUTH_SECRET", "CLUB_INBOX_EMAIL"]));
    }
  });
});

describe("production safeguards", () => {
  it("requires AUTH_SECRET in production once a database is configured", () => {
    expect(() =>
      parseServerEnv({ NODE_ENV: "production", DATABASE_URL: "postgres://u:p@db:5432/gq" }),
    ).toThrowError(/AUTH_SECRET: is required in production/);
  });

  it("allows development with a database but no secret", () => {
    expect(() => parseServerEnv({ DATABASE_URL: "postgres://u:p@db:5432/gq" })).not.toThrow();
  });
});

describe("pickRequired", () => {
  it("returns the configured value", () => {
    const env = parseServerEnv({ AUTH_SECRET: "s".repeat(32) });

    expect(pickRequired(env, "AUTH_SECRET", "signing links")).toBe("s".repeat(32));
  });

  it("throws a MissingEnvError that names the feature needing the value", () => {
    const env = parseServerEnv({});

    expect(() => pickRequired(env, "RESEND_API_KEY", "sending email")).toThrowError(MissingEnvError);
    expect(() => pickRequired(env, "RESEND_API_KEY", "sending email")).toThrowError(/required for sending email/);
  });
});
