import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { newsPath, parsePageNumber } from "@/features/news/presentation";
import { getNewsCategory } from "@/features/news/queries";
import { breadcrumbJsonLd } from "@/lib/seo";
import { headlineLines } from "@/lib/text";
import { CategoryNav, CategoryNavSkeleton, NewsCategoryNav } from "./category-nav";
import { NewsGridSkeleton } from "./news-grid";
import { NewsListingView } from "./news-listing";

/*
 * The paged and category news listings. Each reads its URL parameters inside
 * a Suspense boundary (see the route files) and shares one layout: hero,
 * category navigation, then the article grid.
 */

/** A page number from the URL. Page one has its own address, so it redirects there. */
function requirePage(raw: string | undefined, category?: string): number {
  if (raw === undefined) return 1;
  const page = parsePageNumber(raw);
  if (page === null) notFound();
  if (page === 1) permanentRedirect(newsPath({ page: 1, category }));
  return page;
}

function ListingSection({ children }: { children: React.ReactNode }) {
  return (
    <section aria-label="News" className="bg-ivory-50 pt-section-sm pb-section">
      <div className="container-site">{children}</div>
    </section>
  );
}

/** /news/page/<n>: older stories across every category. */
export async function PagedNewsView({ params }: { params: Promise<{ page: string }> }) {
  const page = requirePage((await params).page);
  const path = newsPath({ page });
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "News", path: "/news" },
          { name: `Page ${page}`, path },
        ])}
      />
      <PageHero
        variant="compact"
        eyebrow={`Club news, page ${page}`}
        title={["More club", "news."]}
        crumbs={[{ label: "News", href: "/news" }, { label: `Page ${page}` }]}
      />
      <NewsCategoryNav />
      <ListingSection>
        <NewsListingView page={page} />
      </ListingSection>
    </>
  );
}

/** /news/category/<slug> and its later pages. */
export async function CategoryNewsView({ params }: { params: Promise<{ category: string; page?: string }> }) {
  const { category: slug, page: rawPage } = await params;
  const lookup = await getNewsCategory(slug);
  if (lookup.status === "missing") notFound();
  if (lookup.status === "unavailable") {
    return (
      <PageHero
        variant="compact"
        eyebrow="Club news"
        title={["News", "unavailable."]}
        crumbs={[{ label: "News", href: "/news" }, { label: "Unavailable" }]}
        lead={<p>This category can&apos;t be loaded right now. Please try again in a few minutes.</p>}
      />
    );
  }

  const { category, categories } = lookup;
  const page = requirePage(rawPage, category.slug);
  const categoryPath = newsPath({ page: 1, category: category.slug });
  const trail = [
    { name: "News", path: "/news" },
    { name: category.name, path: categoryPath },
    ...(page > 1 ? [{ name: `Page ${page}`, path: newsPath({ page, category: category.slug }) }] : []),
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <PageHero
        variant="compact"
        eyebrow={page > 1 ? `Club news, page ${page}` : "Club news"}
        title={headlineLines(category.name)}
        crumbs={trail.map((entry, index) => ({
          label: entry.name,
          href: index < trail.length - 1 ? entry.path : undefined,
        }))}
        lead={category.description ? <p>{category.description}</p> : undefined}
      />
      <CategoryNav categories={categories} current={category.slug} />
      <ListingSection>
        <NewsListingView page={page} category={category} />
      </ListingSection>
    </>
  );
}

/** Placeholder while a listing's parameters and data load. */
export function ListingPageSkeleton() {
  return (
    <>
      <div aria-hidden className="surface-dark bg-navy-950">
        <div className="container-site pt-[calc(var(--header-h)+3.5rem)] pb-14 md:pb-20">
          <div className="h-3 w-32 animate-pulse rounded bg-white/10" />
          <div className="mt-8 h-14 w-2/3 animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <CategoryNavSkeleton />
      <ListingSection>
        <NewsGridSkeleton />
      </ListingSection>
    </>
  );
}
