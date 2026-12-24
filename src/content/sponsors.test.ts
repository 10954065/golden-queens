import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { sponsors } from "./sponsors";

function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe("sponsors", () => {
  it("includes the sponsor the footer credits, with the same name and link", () => {
    const credited = sponsors.find((sponsor) => sponsor.name === siteConfig.credit.name);
    expect(credited?.url).toBe(siteConfig.credit.url);
  });

  it("links every sponsor over https", () => {
    for (const sponsor of sponsors) {
      expect(new URL(sponsor.url).protocol, sponsor.name).toBe("https:");
    }
  });

  it("keeps every logo in public/sponsors at the size the page reserves for it", () => {
    for (const sponsor of sponsors) {
      expect(sponsor.logo.src, sponsor.name).toMatch(/^\/sponsors\/[a-z0-9-]+\.png$/);
      const file = path.join(process.cwd(), "public", sponsor.logo.src);
      expect(pngSize(file), sponsor.name).toEqual({ width: sponsor.logo.width, height: sponsor.logo.height });
    }
  });
});
