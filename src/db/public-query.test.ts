import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({
  isDatabaseConfigured: vi.fn<() => boolean>(),
  getDb: vi.fn(),
}));
const env = vi.hoisted(() => ({ NODE_ENV: "development" as "development" | "test" | "production" }));

vi.mock("./client", () => client);
vi.mock("@/lib/env", () => ({ getServerEnv: () => env }));

const { runPublicQuery } = await import("./public-query");

describe("runPublicQuery", () => {
  const fakeDb = { tag: "db" };

  beforeEach(() => {
    client.getDb.mockReturnValue(fakeDb);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    client.isDatabaseConfigured.mockReset();
    client.getDb.mockReset();
    env.NODE_ENV = "development";
  });

  it("in production, treats a missing database as an outage and reports it once", async () => {
    env.NODE_ENV = "production";
    client.isDatabaseConfigured.mockReturnValue(false);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const first = await runPublicQuery("players", [], vi.fn());
    const second = await runPublicQuery("articles", [], vi.fn());

    expect(first).toEqual({ value: [], ok: false });
    expect(second).toEqual({ value: [], ok: false });
    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(consoleError.mock.calls[0]?.[0]).toContain("DATABASE_URL is not set in production");
  });

  it("returns the fallback as a healthy result when no database is configured", async () => {
    client.isDatabaseConfigured.mockReturnValue(false);
    const run = vi.fn();

    const result = await runPublicQuery("players", [], run);

    expect(result).toEqual({ value: [], ok: true });
    expect(run).not.toHaveBeenCalled();
    expect(client.getDb).not.toHaveBeenCalled();
  });

  it("returns the query value when the read succeeds", async () => {
    client.isDatabaseConfigured.mockReturnValue(true);
    const run = vi.fn().mockResolvedValue(["a", "b"]);

    const result = await runPublicQuery("players", [], run);

    expect(result).toEqual({ value: ["a", "b"], ok: true });
    expect(run).toHaveBeenCalledWith(fakeDb);
  });

  it("logs the failure and returns the fallback flagged as not ok when the read throws", async () => {
    client.isDatabaseConfigured.mockReturnValue(true);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("connection refused");

    const result = await runPublicQuery("fixtures", { next: null }, () => Promise.reject(failure));

    expect(result).toEqual({ value: { next: null }, ok: false });
    expect(consoleError).toHaveBeenCalledWith('[db] public query "fixtures" failed', failure);
  });
});
