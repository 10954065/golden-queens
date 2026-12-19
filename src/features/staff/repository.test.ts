import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { mediaAssets, staff } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { listTechnicalTeam } from "./repository";

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const past = new Date("2026-12-01T12:00:00Z");
const published = { status: "published", publishedAt: past, publicationConsent: true, consentRecordedAt: past } as const;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(staff);
  await testDb.db.delete(mediaAssets);
});

function member(slug: string, values: Partial<typeof staff.$inferInsert> = {}): typeof staff.$inferInsert {
  return { slug, name: slug, roleTitle: "Coach", department: "coaching", ...values };
}

describe("listTechnicalTeam", () => {
  it("lists only published, consented, due profiles in the club's order", async () => {
    await testDb.db.insert(staff).values([
      member("second", { sortOrder: 2, ...published }),
      member("first", { sortOrder: 1, department: "management", ...published }),
      member("draft"),
      member("scheduled", { ...published, publishedAt: new Date("2027-01-01T00:00:00Z") }),
    ]);

    const team = await listTechnicalTeam(testDb.db, now);

    expect(team.map((profile) => profile.slug)).toEqual(["first", "second"]);
  });

  it("shows qualifications exactly as recorded, dropping blank entries", async () => {
    await testDb.db
      .insert(staff)
      .values(member("qualified", { qualifications: ["CAF C Licence", "  "], ...published }));

    const [profile] = await listTechnicalTeam(testDb.db, now);

    expect(profile?.qualifications).toEqual(["CAF C Licence"]);
  });

  it("returns photos only with confirmed usage consent, and no consent records", async () => {
    const [blocked] = await testDb.db
      .insert(mediaAssets)
      .values({ kind: "image", url: "/uploads/blocked.jpg", altText: "Coach", usageConsentConfirmed: false })
      .returning({ id: mediaAssets.id });
    await testDb.db
      .insert(staff)
      .values(member("no-photo-consent", { photoId: blocked?.id, consentNote: "Email on file", ...published }));

    const [profile] = await listTechnicalTeam(testDb.db, now);

    expect(profile?.photo).toBeNull();
    expect(Object.keys(profile ?? {})).not.toContain("consentNote");
  });
});
