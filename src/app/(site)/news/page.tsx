import { Suspense } from "react";
import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { CompactStory, LeadStory } from "@/components/news/article-cards";
import { CategoryNavSkeleton, NewsCategoryNav } from "@/components/news/category-nav";
import { NewsEmpty, NewsGrid, NewsGridSkeleton, NewsUnavailable } from "@/components/news/news-grid";
import { Pagination } from "@/components/news/pagination";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { pageCount } from "@/features/news/presentation";
import { getFeaturedArticles, getNewsListing } from "@/features/news/queries";
import type { ArticleCard } from "@/features/news/repository";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

const FEATURED_COUNT = 3;

export async function generateMetadata(): Promise<Metadata> {
  const [{ articles }, featured] = await Promise.all([getNewsListing(1), getFeaturedArticles(FEATURED_COUNT)]);
  return withDemoRobots(
    pageMetadata({
      title: "News",
      description:
        "Club news, match reports, announcements and stories from Golden Queens Sporting Club in Greater Accra, Ghana.",
      path: "/news",
    }),
    [...articles, ...featured].some((article) => article.isDemo),
  );
}

/** The lead story and up to two more: featured stories first, otherwise the newest. */
function pickTopStories(featured: readonly ArticleCard[], latest: readonly ArticleCard[]): ArticleCard[] {
  const source = featured.length ? featured : latest;
  return source.slice(0, FEATURED_COUNT);
}

async function NewsFront() {
  const [listing, featured] = await Promise.all([getNewsListing(1), getFeaturedArticles(FEATURED_COUNT)]);
  if (!listing.ok) return <NewsUnavailable />;
  if (listing.total === 0) return <NewsEmpty />;

  const [lead, ...secondary] = pickTopStories(featured, listing.articles);
  const shown = new Set([lead?.id, ...secondary.map((article) => article.id)]);
  const latest = listing.articles.filter((article) => !shown.has(article.id));
  const totalPages = pageCount(listing.total);

  return (
    <div className="space-y-20">
      {lead ? (
        <section aria-labelledby="featured-heading">
          <h2 id="featured-heading" className="sr-only">
            {featured.length ? "Featured stories" : "Latest stories"}
          </h2>
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <LeadStory article={lead} priority />
            </Reveal>
            {secondary.length ? (
              <ul className="flex flex-col gap-8 lg:col-span-5 lg:border-l lg:border-navy-950/10 lg:pl-12">
                {secondary.map((article, index) => (
                  <Reveal as="li" key={article.id} delay={0.06 * (index + 1)}>
                    <CompactStory article={article} />
                  </Reveal>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {latest.length ? (
        <section aria-labelledby="latest-heading" className="border-t border-navy-950/10 pt-16">
          <SectionHeading id="latest-heading" eyebrow="Latest" title="More from the club" size="sm" />
          <div className="mt-12">
            <NewsGrid articles={latest} />
          </div>
          <Pagination page={1} totalPages={totalPages} />
        </section>
      ) : (
        <Pagination page={1} totalPages={totalPages} />
      )}
    </div>
  );
}

/** The news homepage: featured stories, then the latest articles with pagination. */
export default function NewsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "News", path: "/news" }])} />
      <PageHero
        variant="compact"
        eyebrow="Club news"
        title={["News and", "stories."]}
        photo="celebration"
        crumbs={[{ label: "News" }]}
        lead={<p>Club news, match reports and announcements from Golden Queens, with stories from the pitch and beyond it.</p>}
      />
      <Suspense fallback={<CategoryNavSkeleton />}>
        <NewsCategoryNav />
      </Suspense>
      <section aria-label="News" className="bg-ivory-50 pt-section-sm pb-section">
        <div className="container-site">
          <Suspense fallback={<NewsGridSkeleton />}>
            <NewsFront />
          </Suspense>
        </div>
      </section>
    </>
  );
}
