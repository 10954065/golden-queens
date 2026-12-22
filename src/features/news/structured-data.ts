import { getSiteUrl, siteConfig } from "@/config/site";
import type { JsonLdObject } from "@/lib/seo";
import type { ArticleDetail } from "./article-detail";

/**
 * schema.org NewsArticle for a published article. Demonstration articles get
 * none, so sample content is never presented to search engines as club news.
 * A byline is the name of the person who wrote the piece; without one the
 * club itself is credited.
 */
export function newsArticleJsonLd(article: ArticleDetail): JsonLdObject | null {
  if (article.isDemo) return null;
  const site = getSiteUrl();
  const absolute = (path: string) => new URL(path, site).toString();
  const url = absolute(`/news/${article.slug}`);
  const club = { "@type": "Organization", name: siteConfig.name, url: absolute("/") };
  const byline = article.bylineName?.trim();
  const description = article.seoDescription ?? article.excerpt;
  const modified = article.updatedAt > article.publishedAt ? article.updatedAt : article.publishedAt;

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    ...(description ? { description } : {}),
    url,
    mainEntityOfPage: url,
    datePublished: article.publishedAt.toISOString(),
    dateModified: modified.toISOString(),
    author: byline ? { "@type": "Person", name: byline } : club,
    publisher: { ...club, logo: { "@type": "ImageObject", url: absolute("/brand/crest.png") } },
    ...(article.cover ? { image: [absolute(article.cover.url)] } : {}),
    ...(article.category ? { articleSection: article.category.name } : {}),
  };
}
