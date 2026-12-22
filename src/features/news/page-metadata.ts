import "server-only";
import type { Metadata } from "next";
import { pageMetadata, withDemoRobots } from "@/lib/seo";
import { newsPath, pageCount, parsePageNumber } from "./presentation";
import { getNewsCategories, getNewsCategory, getNewsListing } from "./queries";

/*
 * Metadata and prerendered parameters for the paged and category news
 * listings. Cache Components needs at least one parameter to prerender, so
 * an empty list returns a placeholder that fails validation and resolves to
 * a 404 without a database read.
 */

const PLACEHOLDER = "__none__";
const NOT_FOUND: Metadata = { title: "News", robots: { index: false } };

/** Page numbers from 2 up to the last page of a listing. */
async function laterPages(category?: string): Promise<string[]> {
  const { total } = await getNewsListing(1, category);
  return Array.from({ length: pageCount(total) - 1 }, (_, index) => String(index + 2));
}

export async function pagedNewsParams(): Promise<{ page: string }[]> {
  const pages = await laterPages();
  return pages.length ? pages.map((page) => ({ page })) : [{ page: PLACEHOLDER }];
}

export async function categoryParams(): Promise<{ category: string }[]> {
  const { categories } = await getNewsCategories();
  return categories.length ? categories.map(({ slug }) => ({ category: slug })) : [{ category: PLACEHOLDER }];
}

export async function categoryPageParams(): Promise<{ category: string; page: string }[]> {
  const { categories } = await getNewsCategories();
  const params = (
    await Promise.all(
      categories.map(async ({ slug }) => (await laterPages(slug)).map((page) => ({ category: slug, page }))),
    )
  ).flat();
  return params.length ? params : [{ category: PLACEHOLDER, page: PLACEHOLDER }];
}

export async function pagedNewsMetadata(rawPage: string): Promise<Metadata> {
  const page = parsePageNumber(rawPage);
  if (page === null || page < 2) return NOT_FOUND;
  const { articles } = await getNewsListing(page);
  return withDemoRobots(
    pageMetadata({
      title: `News, page ${page}`,
      description: `Earlier news, match reports and announcements from Golden Queens Sporting Club (page ${page}).`,
      path: newsPath({ page }),
    }),
    articles.some((article) => article.isDemo),
  );
}

export async function categoryMetadata(slug: string, rawPage?: string): Promise<Metadata> {
  const page = rawPage === undefined ? 1 : parsePageNumber(rawPage);
  const lookup = await getNewsCategory(slug);
  if (page === null || lookup.status !== "found") return NOT_FOUND;
  const { category } = lookup;
  const { articles } = await getNewsListing(page, category.slug);
  const title = page > 1 ? `${category.name}, page ${page}` : category.name;
  return withDemoRobots(
    pageMetadata({
      title,
      description:
        category.description ?? `${category.name} from Golden Queens Sporting Club in Greater Accra, Ghana.`,
      path: newsPath({ page, category: category.slug }),
    }),
    articles.some((article) => article.isDemo),
  );
}
