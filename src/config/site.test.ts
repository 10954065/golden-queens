import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, locationLabel, siteConfig } from "./site";

describe("confirmed club identity", () => {
  it("uses the official motto, founding year and home venue from the backstory", () => {
    expect(siteConfig.motto).toBe("Stronger! Together!");
    expect(siteConfig.founded).toBe(2026);
    expect(locationLabel).toBe("Tuba Astro Turf, Greater Accra, Ghana");
  });

  it("lists exactly the four official values", () => {
    expect(siteConfig.values.map((value) => value.key)).toEqual(["development", "education", "welfare", "unity"]);
  });

  it("never describes the club as a national team", () => {
    const copy = [siteConfig.description, siteConfig.tagline, ...siteConfig.keywords].join(" ");

    expect(copy).not.toMatch(/national team|black queens/i);
  });
});

describe("getSiteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses NEXT_PUBLIC_SITE_URL when it is set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://goldenqueens.example");

    expect(getSiteUrl().origin).toBe("https://goldenqueens.example");
  });

  it("falls back to the local development origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);

    expect(getSiteUrl().origin).toBe("http://localhost:3100");
  });
});
