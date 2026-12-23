import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { siteSettings } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { readPublicSettings } from "./repository";
import { isPlatformUrl, mapLinks, NO_PUBLIC_SETTINGS, parsePublicSettings, toContactDetails, toSocialLinks } from "./schema";

describe("contact details", () => {
  it("links a confirmed email, phone and WhatsApp number", () => {
    expect(
      toContactDetails({ email: "Hello@GoldenQueens.example", phone: "+233 24 123 4567", whatsapp: "024 123 4567" }),
    ).toEqual({
      email: "hello@goldenqueens.example",
      phone: { display: "+233 24 123 4567", href: "tel:+233241234567" },
      whatsapp: { display: "024 123 4567", href: "https://wa.me/0241234567" },
    });
  });

  it("leaves out anything not set", () => {
    expect(toContactDetails({ email: null })).toEqual({ email: null, phone: null, whatsapp: null });
  });
});

describe("social links", () => {
  it("accepts https links on each platform's own domains", () => {
    expect(isPlatformUrl("instagram", "https://www.instagram.com/goldenqueens")).toBe(true);
    expect(isPlatformUrl("facebook", "https://m.facebook.com/goldenqueens")).toBe(true);
    expect(isPlatformUrl("x", "https://twitter.com/goldenqueens")).toBe(true);
    expect(isPlatformUrl("whatsapp", "https://wa.me/233241234567")).toBe(true);
  });

  it("refuses other hosts, look-alike domains, plain http and embedded credentials", () => {
    expect(isPlatformUrl("instagram", "https://instagram.com.evil.example/x")).toBe(false);
    expect(isPlatformUrl("instagram", "https://notinstagram.com/x")).toBe(false);
    expect(isPlatformUrl("facebook", "http://facebook.com/x")).toBe(false);
    expect(isPlatformUrl("youtube", "https://user:pass@youtube.com/x")).toBe(false);
    expect(isPlatformUrl("tiktok", "javascript:alert(1)")).toBe(false);
    expect(isPlatformUrl("linkedin", "not a url")).toBe(false);
  });

  it("keeps valid links in order, one per platform, and drops the rest", () => {
    expect(
      toSocialLinks([
        { platform: "instagram", url: "https://instagram.com/gq" },
        { platform: "facebook", url: "https://evil.example/gq" },
        { platform: "instagram", url: "https://instagram.com/other" },
        { platform: "myspace", url: "https://myspace.com/gq" },
        "not an object",
        { platform: "youtube", url: "https://www.youtube.com/@gq" },
      ]),
    ).toEqual([
      { platform: "instagram", url: "https://instagram.com/gq" },
      { platform: "youtube", url: "https://www.youtube.com/@gq" },
    ]);
    expect(toSocialLinks({ platform: "instagram" })).toEqual([]);
  });
});

describe("map links", () => {
  it("builds the embed, OpenStreetMap and Google Maps links around the pin", () => {
    const links = mapLinks({ latitude: 5.6, longitude: -0.2 });
    expect(links.embed).toBe(
      "https://www.openstreetmap.org/export/embed.html?bbox=-0.204000,5.596000,-0.196000,5.604000&layer=mapnik&marker=5.600000,-0.200000",
    );
    expect(links.openStreetMap).toBe("https://www.openstreetmap.org/?mlat=5.600000&mlon=-0.200000#map=17/5.600000/-0.200000");
    expect(links.googleMaps).toBe("https://www.google.com/maps/search/?api=1&query=5.600000,-0.200000");
  });
});

describe("parsePublicSettings", () => {
  it("shows nothing when nothing is set", () => {
    expect(parsePublicSettings([])).toEqual({ settings: NO_PUBLIC_SETTINGS, invalid: [] });
  });

  it("reads every confirmed setting", () => {
    const { settings, invalid } = parsePublicSettings([
      { key: "contact", value: { email: "hello@gq.example", phone: null } },
      { key: "social", value: [{ platform: "tiktok", url: "https://www.tiktok.com/@gq" }] },
      { key: "location", value: { verified: true, latitude: 5.62, longitude: -0.31, directions: "  Gate on the main road.  " } },
      { key: "unrelated", value: { anything: true } },
    ]);
    expect(invalid).toEqual([]);
    expect(settings).toEqual({
      contact: { email: "hello@gq.example", phone: null, whatsapp: null },
      socials: [{ platform: "tiktok", url: "https://www.tiktok.com/@gq" }],
      location: { latitude: 5.62, longitude: -0.31, directions: "Gate on the main road." },
    });
  });

  it("publishes no location until it is marked verified, and none outside Ghana", () => {
    const unverified = parsePublicSettings([{ key: "location", value: { verified: false, latitude: 5.6, longitude: -0.2 } }]);
    expect(unverified.settings.location).toBeNull();
    expect(unverified.invalid).toEqual(["location"]);

    const swapped = parsePublicSettings([{ key: "location", value: { verified: true, latitude: -0.2, longitude: 5.6 } }]);
    expect(swapped.settings.location).toBeNull();
  });

  it("reports invalid values and ignores them", () => {
    const { settings, invalid } = parsePublicSettings([
      { key: "contact", value: { email: "not an email" } },
      { key: "social", value: [{ platform: "instagram", url: "http://instagram.com/gq" }] },
    ]);
    expect(settings).toEqual(NO_PUBLIC_SETTINGS);
    expect(invalid).toEqual(["contact", "social"]);
    expect(parsePublicSettings([{ key: "social", value: "instagram" }]).invalid).toEqual(["social"]);
  });
});

describe("readPublicSettings", () => {
  let testDb: TestDatabase;

  beforeAll(async () => {
    testDb = await createTestDb();
  });

  afterAll(async () => {
    await testDb?.close();
  });

  it("reads only the public keys from site_settings", async () => {
    await testDb.db.insert(siteSettings).values([
      { key: "contact", value: { email: "club@gq.example" } },
      { key: "feature.private", value: { secret: true } },
    ]);
    const { settings, invalid } = await readPublicSettings(testDb.db);
    expect(invalid).toEqual([]);
    expect(settings.contact.email).toBe("club@gq.example");
    expect(settings.socials).toEqual([]);
    expect(settings.location).toBeNull();
  });
});
