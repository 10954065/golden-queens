import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd, withDemoRobots } from "./seo";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://club.example.org");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("pageMetadata", () => {
  it("sets the canonical path and matching social cards", () => {
    const metadata = pageMetadata({ title: "The Club", description: "Our story.", path: "/club" });

    expect(metadata.title).toBe("The Club");
    expect(metadata.description).toBe("Our story.");
    expect(metadata.alternates).toEqual({ canonical: "/club" });
    expect(metadata.openGraph).toMatchObject({
      url: "/club",
      title: "The Club | Golden Queens SC",
      siteName: "Golden Queens Sporting Club",
      locale: "en_GB",
    });
    expect(metadata.twitter).toMatchObject({ title: "The Club | Golden Queens SC", description: "Our story." });
  });
});

describe("withDemoRobots", () => {
  const base = pageMetadata({ title: "The Squad", description: "Players.", path: "/team" });

  it("keeps pages showing demonstration records out of search results", () => {
    const metadata = withDemoRobots(base, true);
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates).toEqual(base.alternates);
    expect(base.robots).toBeUndefined();
  });

  it("leaves pages with only real records untouched", () => {
    expect(withDemoRobots(base, false)).toBe(base);
  });
});

describe("breadcrumbJsonLd", () => {
  it("starts at the homepage and resolves absolute URLs against the site URL", () => {
    const data = breadcrumbJsonLd([
      { name: "The Club", path: "/club" },
      { name: "Football Identity", path: "/club/philosophy" },
    ]);

    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://club.example.org/" },
      { "@type": "ListItem", position: 2, name: "The Club", item: "https://club.example.org/club" },
      {
        "@type": "ListItem",
        position: 3,
        name: "Football Identity",
        item: "https://club.example.org/club/philosophy",
      },
    ]);
  });
});

describe("serializeJsonLd", () => {
  it("escapes angle brackets so a value cannot close the script element", () => {
    const json = serializeJsonLd({ "@context": "https://schema.org", "@type": "Thing", name: "</script><b>" });

    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toMatchObject({ name: "</script><b>" });
  });
});
