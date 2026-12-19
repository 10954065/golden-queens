import type { Metadata } from "next";
import { getSiteUrl, siteConfig } from "@/config/site";

export interface PageMetadataInput {
  /** Page title; the root layout's template appends the club name. */
  title: string;
  description: string;
  /** Site-relative path, e.g. "/club". Resolved against the site URL. */
  path: string;
}

/**
 * Standard metadata for an inner page: title, description, canonical URL and
 * matching Open Graph / Twitter cards. Open Graph is replaced (not merged) per
 * page, so the site name and locale are repeated here.
 */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const socialTitle = `${title} | ${siteConfig.shortName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: "en_GB",
      url: path,
      title: socialTitle,
      description,
    },
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}

/**
 * Keeps a page that shows demonstration records out of search results (links
 * are still followed), so sample content is never indexed as club information.
 */
export function withDemoRobots(metadata: Metadata, showsDemoContent: boolean): Metadata {
  return showsDemoContent ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export type JsonLdObject = { "@context": "https://schema.org"; "@type": string } & Record<string, unknown>;

/** schema.org BreadcrumbList, starting at the homepage. Contains no claims about the club. */
export function breadcrumbJsonLd(trail: readonly BreadcrumbEntry[]): JsonLdObject {
  const base = getSiteUrl();
  const entries = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: new URL(entry.path, base).toString(),
    })),
  };
}

/**
 * Serialises structured data for an inline `<script type="application/ld+json">`.
 * `<` is escaped so no value can close the script element early (Next.js
 * JSON-LD guidance).
 */
export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
