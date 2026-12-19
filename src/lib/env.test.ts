import { afterEach, describe, expect, it, vi } from "vitest";

async function loadEnv() {
  vi.resetModules();
  return import("./env");
}

describe("server env accessor", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns a configured value through requireEnv", async () => {
    vi.stubEnv("AUTH_SECRET", "k".repeat(40));
    const { requireEnv } = await loadEnv();

    expect(requireEnv("AUTH_SECRET", "signing unsubscribe links")).toBe("k".repeat(40));
  });

  it("names the feature when a required value is missing", async () => {
    vi.stubEnv("AUTH_SECRET", "");
    const { requireEnv, MissingEnvError } = await loadEnv();

    expect(() => requireEnv("AUTH_SECRET", "signing unsubscribe links")).toThrowError(MissingEnvError);
  });

  it("parses the environment once and caches the result", async () => {
    vi.stubEnv("CLUB_INBOX_EMAIL", "club@example.org");
    const { getServerEnv } = await loadEnv();

    expect(getServerEnv()).toBe(getServerEnv());
  });
});
