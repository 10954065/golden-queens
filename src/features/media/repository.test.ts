import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { galleries, galleryItems, mediaAssets } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { findGallery, listGalleries, listGallerySlugs, listLatestVideos } from "./repository";

/**
 * The public media read models. Guarantees: only published galleries whose
 * publication time has arrived appear; a photo or video appears only once
 * the club has confirmed permission to publish it; galleries with nothing
 * publishable are left out of the listing.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const days = (count: number) => new Date(now.getTime() + count * 24 * 60 * 60 * 1000);

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(galleryItems);
  await testDb.db.delete(galleries);
  await testDb.db.delete(mediaAssets);
});

type MediaValues = Partial<typeof mediaAssets.$inferInsert>;

async function insertMedia(values: MediaValues): Promise<string> {
  const [row] = await testDb.db
    .insert(mediaAssets)
    .values({ kind: "image", url: "/uploads/photo.jpg", altText: "Photo", usageConsentConfirmed: true, ...values })
    .returning({ id: mediaAssets.id });
  if (!row) throw new Error("media insert failed");
  return row.id;
}

const photo = (values: MediaValues = {}) => insertMedia(values);
const video = (values: MediaValues = {}) =>
  insertMedia({ kind: "video", url: null, videoProvider: "youtube", videoId: "dQw4w9WgXcQ", altText: "Highlights", ...values });

async function insertGallery(values: Partial<typeof galleries.$inferInsert> & { slug: string }, mediaIds: string[] = []) {
  const [row] = await testDb.db
    .insert(galleries)
    .values({ title: `Gallery ${values.slug}`, status: "published", publishedAt: days(-1), ...values })
    .returning({ id: galleries.id });
  if (!row) throw new Error("gallery insert failed");
  if (mediaIds.length) {
    await testDb.db
      .insert(galleryItems)
      .values(mediaIds.map((mediaId, sortOrder) => ({ galleryId: row.id, mediaId, sortOrder })));
  }
  return row.id;
}

const slugs = (list: { slug: string }[]) => list.map((item) => item.slug);

describe("listGalleries", () => {
  it("lists live galleries with something to show, most recent event first", async () => {
    await insertGallery({ slug: "older", eventDate: "2026-10-01", category: "training" }, [await photo()]);
    await insertGallery({ slug: "newer", eventDate: "2026-12-01", category: "matches" }, [await photo()]);
    await insertGallery({ slug: "undated", eventDate: null, publishedAt: days(-2) }, [await photo()]);
    await insertGallery({ slug: "draft", status: "draft", publishedAt: null }, [await photo()]);
    await insertGallery({ slug: "scheduled", publishedAt: days(2) }, [await photo()]);
    await insertGallery({ slug: "only-unconsented" }, [await photo({ usageConsentConfirmed: false })]);
    await insertGallery({ slug: "empty" });

    const list = await listGalleries(testDb.db, now);
    expect(slugs(list)).toEqual(["newer", "older", "undated"]);
    expect(list[0]).toMatchObject({ category: "matches", eventDate: "2026-12-01" });
  });

  it("counts only publishable photos and videos", async () => {
    await insertGallery({ slug: "mixed" }, [
      await photo(),
      await photo(),
      await photo({ usageConsentConfirmed: false }),
      await video(),
      await video({ usageConsentConfirmed: false }),
      await video({ videoProvider: "dailymotion", videoId: "x7tgad0" }),
    ]);

    const [gallery] = await listGalleries(testDb.db, now);
    expect(gallery).toMatchObject({ photoCount: 2, videoCount: 1 });
  });

  it("uses the chosen cover when consented, otherwise the first publishable photo", async () => {
    const chosen = await photo({ url: "/uploads/chosen.jpg" });
    const blockedCover = await photo({ url: "/uploads/blocked.jpg", usageConsentConfirmed: false });
    await insertGallery({ slug: "chosen", coverId: chosen }, [await photo({ url: "/uploads/first-a.jpg" })]);
    await insertGallery({ slug: "fallback", coverId: blockedCover, publishedAt: days(-2) }, [
      await photo({ url: "/uploads/unconsented.jpg", usageConsentConfirmed: false }),
      await photo({ url: "/uploads/first-b.jpg" }),
      await photo({ url: "/uploads/second-b.jpg" }),
    ]);
    await insertGallery({ slug: "video-only", publishedAt: days(-3) }, [await video()]);

    const list = await listGalleries(testDb.db, now);
    const cover = (slug: string) => list.find((gallery) => gallery.slug === slug)?.cover?.url ?? null;
    expect(cover("chosen")).toBe("/uploads/chosen.jpg");
    expect(cover("fallback")).toBe("/uploads/first-b.jpg");
    expect(cover("video-only")).toBeNull();
  });
});

describe("findGallery", () => {
  it("returns publishable items in order, with captions and credits", async () => {
    const first = await photo({ url: "/uploads/1.jpg", altText: "Warm-up", caption: "Asset caption", credit: "Club media", width: 1200, height: 800 });
    const hidden = await photo({ url: "/uploads/hidden.jpg", usageConsentConfirmed: false });
    const clip = await video({ url: "/uploads/poster.jpg", width: 1280, height: 720, caption: "Goal of the day" });
    const badClip = await video({ videoProvider: "youtube", videoId: "bad" });
    const galleryId = await insertGallery({ slug: "open-day", description: "Open day at Tuba.", category: "events" }, [
      first,
      hidden,
      clip,
      badClip,
    ]);
    await testDb.db
      .update(galleryItems)
      .set({ caption: "Item caption" })
      .where(and(eq(galleryItems.galleryId, galleryId), eq(galleryItems.mediaId, first)));

    const gallery = await findGallery(testDb.db, "open-day", now);
    expect(gallery).toMatchObject({ slug: "open-day", description: "Open day at Tuba.", category: "events", photoCount: 1, videoCount: 1 });
    expect(gallery?.items).toEqual([
      {
        id: expect.any(String),
        kind: "photo",
        image: { url: "/uploads/1.jpg", alt: "Warm-up", width: 1200, height: 800, blurDataUrl: null },
        caption: "Item caption",
        credit: "Club media",
      },
      {
        id: expect.any(String),
        kind: "video",
        title: "Highlights",
        video: expect.objectContaining({ provider: "youtube", id: "dQw4w9WgXcQ" }),
        poster: { url: "/uploads/poster.jpg", alt: "Highlights", width: 1280, height: 720, blurDataUrl: null },
        caption: "Goal of the day",
        credit: null,
      },
    ]);
  });

  it("treats drafts, scheduled galleries and unknown slugs as missing", async () => {
    await insertGallery({ slug: "draft", status: "draft", publishedAt: null }, [await photo()]);
    await insertGallery({ slug: "later", publishedAt: days(1) }, [await photo()]);

    expect(await findGallery(testDb.db, "draft", now)).toBeNull();
    expect(await findGallery(testDb.db, "later", now)).toBeNull();
    expect(await findGallery(testDb.db, "nothing-here", now)).toBeNull();
  });

  it("still finds a live gallery whose items are not yet publishable", async () => {
    await insertGallery({ slug: "awaiting-consent" }, [await photo({ usageConsentConfirmed: false })]);

    const gallery = await findGallery(testDb.db, "awaiting-consent", now);
    expect(gallery?.items).toEqual([]);
  });
});

describe("listLatestVideos", () => {
  it("lists publishable videos from live galleries, newest gallery first, each video once", async () => {
    const shared = await video({ videoId: "aaaaaaaaaaa", altText: "Shared clip" });
    await insertGallery({ slug: "recent", eventDate: "2026-12-10" }, [shared, await video({ videoId: "bbbbbbbbbbb" })]);
    await insertGallery({ slug: "older", eventDate: "2026-11-01" }, [shared, await video({ videoId: "ccccccccccc" })]);
    await insertGallery({ slug: "draft", status: "draft", publishedAt: null }, [await video({ videoId: "ddddddddddd" })]);
    await insertGallery({ slug: "blocked" }, [await video({ videoId: "eeeeeeeeeee", usageConsentConfirmed: false })]);

    const videos = await listLatestVideos(testDb.db, 10, now);
    expect(videos.map((item) => item.video.id)).toEqual(["aaaaaaaaaaa", "bbbbbbbbbbb", "ccccccccccc"]);
    expect(videos[0]?.gallery).toEqual({ slug: "recent", title: "Gallery recent" });
    expect(videos[0]?.title).toBe("Shared clip");
  });

  it("respects the limit", async () => {
    await insertGallery({ slug: "many" }, [
      await video({ videoId: "aaaaaaaaaaa" }),
      await video({ videoId: "bbbbbbbbbbb" }),
      await video({ videoId: "ccccccccccc" }),
    ]);

    expect(await listLatestVideos(testDb.db, 2, now)).toHaveLength(2);
  });
});

describe("listGallerySlugs", () => {
  it("returns live gallery slugs only", async () => {
    await insertGallery({ slug: "live" }, [await photo()]);
    await insertGallery({ slug: "later", publishedAt: days(1) });

    expect(await listGallerySlugs(testDb.db, now)).toEqual(["live"]);
  });
});
