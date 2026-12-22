import { parseVideoUrl, type VideoRef } from "@/features/media/video";

/** The parts of a rendered Markdown (hast) node this module reads. */
export interface MarkdownNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
}

function textOf(node: MarkdownNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

/**
 * A paragraph that holds nothing but a YouTube or Vimeo link is shown as an
 * embedded player, so editors can paste a video address on its own line.
 * The link text becomes the video's title when it is not just the address.
 */
export function standaloneVideoLink(node: MarkdownNode | undefined): (VideoRef & { label: string }) | null {
  const meaningful = (node?.children ?? []).filter((child) => !(child.type === "text" && !child.value?.trim()));
  const [only] = meaningful;
  if (meaningful.length !== 1 || only?.type !== "element" || only.tagName !== "a") return null;
  const href = only.properties?.href;
  if (typeof href !== "string") return null;
  const video = parseVideoUrl(href);
  if (!video) return null;
  const label = textOf(only).trim();
  return { ...video, label: label === href ? "" : label };
}

/** Links that leave the site (http and https); everything else stays in the same tab without extra handling. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
