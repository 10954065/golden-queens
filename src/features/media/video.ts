/**
 * Embedded video, never re-hosted. Only YouTube and Vimeo are supported, and
 * an id is accepted only in the exact shape each provider uses, so a stored
 * value can never alter the embed URL. Embeds load only after the visitor
 * presses play (see components/media/video-embed.tsx), through YouTube's
 * privacy-enhanced domain or with Vimeo's do-not-track flag.
 */

export type VideoProvider = "youtube" | "vimeo";

export interface VideoRef {
  provider: VideoProvider;
  id: string;
}

export interface VideoEmbed extends VideoRef {
  /** Player URL for the iframe; starts playing because the visitor already pressed play. */
  embedUrl: string;
  /** The video's own page, for visitors without JavaScript. */
  watchUrl: string;
  /** Provider poster frame, when one is available without an API call. */
  thumbnailUrl: string | null;
}

/**
 * The id shape each provider uses. Also applied by the gallery queries, so a
 * gallery's video count matches the videos that can actually be played.
 */
export const VIDEO_ID_PATTERNS: Record<VideoProvider, string> = {
  youtube: "^[A-Za-z0-9_-]{11}$",
  vimeo: "^\\d{6,12}$",
};

const ID_PATTERNS: Record<VideoProvider, RegExp> = {
  youtube: new RegExp(VIDEO_ID_PATTERNS.youtube),
  vimeo: new RegExp(VIDEO_ID_PATTERNS.vimeo),
};

function asProvider(value: string): VideoProvider | null {
  const normalised = value.trim().toLowerCase();
  return normalised === "youtube" || normalised === "vimeo" ? normalised : null;
}

/** A playable embed from a stored provider and id, or null when either is not supported. */
export function toVideoEmbed(provider: string | null | undefined, id: string | null | undefined): VideoEmbed | null {
  if (!provider || !id) return null;
  const known = asProvider(provider);
  if (!known || !ID_PATTERNS[known].test(id)) return null;
  if (known === "youtube") {
    return {
      provider: known,
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  return {
    provider: known,
    id,
    embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`,
    watchUrl: `https://vimeo.com/${id}`,
    thumbnailUrl: null,
  };
}

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com"]);

function youtubeId(url: URL): string | null {
  if (url.hostname === "youtu.be") return url.pathname.slice(1);
  if (!YOUTUBE_HOSTS.has(url.hostname)) return null;
  if (url.pathname === "/watch") return url.searchParams.get("v");
  const match = /^\/(?:shorts|embed)\/([^/]+)$/.exec(url.pathname);
  return match?.[1] ?? null;
}

function vimeoId(url: URL): string | null {
  if (VIMEO_HOSTS.has(url.hostname)) return /^\/(\d+)$/.exec(url.pathname)?.[1] ?? null;
  if (url.hostname === "player.vimeo.com") return /^\/video\/(\d+)$/.exec(url.pathname)?.[1] ?? null;
  return null;
}

/** The video behind a pasted YouTube or Vimeo link (https only), or null for anything else. */
export function parseVideoUrl(value: string): VideoRef | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const youtube = youtubeId(url);
  if (youtube && ID_PATTERNS.youtube.test(youtube)) return { provider: "youtube", id: youtube };
  const vimeo = vimeoId(url);
  if (vimeo && ID_PATTERNS.vimeo.test(vimeo)) return { provider: "vimeo", id: vimeo };
  return null;
}
