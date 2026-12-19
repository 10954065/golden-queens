import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { listLatestArticles, type ArticleCard } from "./repository";

export async function getLatestArticles(limit = 4): Promise<ArticleCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media);
  const result = await runPublicQuery("news.latest", [], (db) => listLatestArticles(db, limit));
  if (result.ok) {
    cacheLife("hours");
  } else {
    // Keep a failed read only briefly so an outage is not served for hours.
    cacheLife("seconds");
  }
  return result.value;
}
