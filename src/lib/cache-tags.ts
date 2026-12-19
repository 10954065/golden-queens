/**
 * Cache tags for public content. Cached reads tag themselves with these, and
 * admin mutations invalidate them (updateTag in server actions) so edits
 * appear immediately while visitors are served from the cache.
 */
export const CACHE_TAGS = {
  players: "players",
  staff: "staff",
  fixtures: "fixtures",
  articles: "articles",
  milestones: "club-milestones",
  media: "media",
  galleries: "galleries",
  settings: "site-settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
