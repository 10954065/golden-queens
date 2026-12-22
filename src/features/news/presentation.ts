import { siteConfig } from "@/config/site";

/** Articles per listing page (/news, /news/page/2, category pages). */
export const ARTICLES_PER_PAGE = 12;

const MAX_PAGE = 9999;

/** The byline shown on an article: the editor's byline, or the club itself. */
export function articleByline(bylineName: string | null): string {
  const trimmed = bylineName?.trim();
  return trimmed ? trimmed : siteConfig.shortName;
}

/** A listing page number from the URL ("2"), or null for anything that is not a plain page number. */
export function parsePageNumber(raw: string): number | null {
  if (!/^[1-9]\d{0,3}$/.test(raw)) return null;
  const page = Number(raw);
  return page <= MAX_PAGE ? page : null;
}

export function pageCount(total: number, perPage: number = ARTICLES_PER_PAGE): number {
  return Math.max(1, Math.ceil(total / perPage));
}

export function pageOffset(page: number, perPage: number = ARTICLES_PER_PAGE): number {
  return (page - 1) * perPage;
}

/** "/news", "/news/page/2", "/news/category/match-reports/page/3". Page one always uses the plain address. */
export function newsPath({ page, category }: { page: number; category?: string }): string {
  const base = category ? `/news/category/${category}` : "/news";
  return page > 1 ? `${base}/page/${page}` : base;
}

export type ShareTarget = "whatsapp" | "facebook" | "x" | "linkedin" | "email";

export interface ShareLink {
  key: ShareTarget;
  label: string;
  href: string;
}

/** Plain share links: no third-party scripts or trackers load until a visitor chooses one. */
export function shareLinks(url: string, title: string): ShareLink[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: "x", label: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { key: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { key: "email", label: "Email", href: `mailto:?subject=${t}&body=${u}` },
  ];
}

/**
 * Page numbers to show in pagination: the first and last pages, the current
 * page and its neighbours, with "gap" where pages are left out.
 */
export function pageWindow(current: number, total: number): (number | "gap")[] {
  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  return pages.flatMap((page, index): (number | "gap")[] => {
    const previous = pages[index - 1];
    if (previous === undefined || page - previous === 1) return [page];
    return page - previous === 2 ? [page - 1, page] : ["gap", page];
  });
}
