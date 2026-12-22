import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ArticleBody } from "@/components/news/article-body";
import { articleCrumbs, ArticleHero } from "@/components/news/article-hero";
import { NewsGrid } from "@/components/news/news-grid";
import { ShareLinks } from "@/components/news/share-links";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl } from "@/config/site";
import type { ArticleCover, ArticleDetail, ReportedMatch } from "@/features/news/article-detail";
import { articleByline, newsPath } from "@/features/news/presentation";
import { getArticle, getArticleSlugs, getRelatedArticles, type ArticleLookup } from "@/features/news/queries";
import { newsArticleJsonLd } from "@/features/news/structured-data";
import { formatMatchDay } from "@/lib/format";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";
import { isValidSlug } from "@/lib/slug";

type ArticlePageProps = { params: Promise<{ slug: string }> };

/**
 * Cache Components needs at least one param to prerender. With no published
 * articles this value is returned instead; it can never be a real slug (it
 * fails the slug pattern), so it resolves to a 404 without a database read.
 */
const NO_ARTICLES_PLACEHOLDER = "__no-articles__";
const RELATED_COUNT = 3;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getArticleSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: NO_ARTICLES_PLACEHOLDER }];
}

async function lookUp(slug: string): Promise<ArticleLookup> {
  return isValidSlug(slug) ? getArticle(slug) : { status: "missing" };
}

function describeArticle(article: ArticleDetail): string {
  return article.seoDescription ?? (article.excerpt || `${article.title}: news from Golden Queens Sporting Club.`);
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status !== "found") return { title: "News", robots: { index: false } };
  const { article } = lookup;
  const base = pageMetadata({
    title: article.seoTitle ?? article.title,
    description: describeArticle(article),
    path: `/news/${article.slug}`,
  });
  const images = article.cover
    ? [{ url: article.cover.url, width: article.cover.width ?? undefined, height: article.cover.height ?? undefined, alt: article.cover.alt }]
    : undefined;
  const modified = article.updatedAt > article.publishedAt ? article.updatedAt : article.publishedAt;
  return withDemoRobots(
    {
      ...base,
      openGraph: {
        ...base.openGraph,
        type: "article",
        publishedTime: article.publishedAt.toISOString(),
        modifiedTime: modified.toISOString(),
        section: article.category?.name,
        authors: [articleByline(article.bylineName)],
        images,
      },
      twitter: { ...base.twitter, images: images?.map((image) => image.url) },
    },
    article.isDemo,
  );
}

function CoverFigure({ cover }: { cover: ArticleCover }) {
  const credit = cover.credit ? `Photo: ${cover.credit}` : null;
  return (
    <figure className="container-site relative z-10 -mt-24 md:-mt-32">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[4px] bg-navy-900 shadow-2xl shadow-navy-950/25">
        <Image
          src={cover.url}
          alt={cover.alt}
          fill
          priority
          sizes="(min-width: 1440px) 1280px, 100vw"
          placeholder={cover.blurDataUrl ? "blur" : "empty"}
          blurDataURL={cover.blurDataUrl ?? undefined}
          className="object-cover"
        />
      </div>
      {cover.caption || credit ? (
        <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-3 text-sm text-stone-500">
          {cover.caption ? <span>{cover.caption}</span> : null}
          {credit ? <span className="font-display text-[0.65rem] font-semibold tracking-[0.14em] uppercase">{credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function MatchLink({ match }: { match: ReportedMatch }) {
  return (
    <Link
      href={`/fixtures/${match.slug}`}
      className="group block rounded-[4px] border border-navy-950/10 bg-white p-5 transition-colors hover:border-navy-950/30"
    >
      <p className="eyebrow text-stone-500">Match report</p>
      <p className="mt-3 font-display text-lg leading-snug font-bold text-navy-950">{match.title}</p>
      <p className="mt-1 text-sm text-stone-600">{formatMatchDay(match.kickoffAt)}</p>
      <span className="mt-4 inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase">
        <span className="link-underline">Match centre</span>
        <ArrowRight aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

async function RelatedArticles({ article }: { article: ArticleDetail }) {
  const related = await getRelatedArticles(article.id, article.category?.slug ?? null, RELATED_COUNT);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related-heading" className="border-t border-navy-950/10 bg-ivory-100 py-section">
      <div className="container-site">
        <SectionHeading id="related-heading" eyebrow="Keep reading" title="More from the club" size="sm" />
        <div className="mt-12">
          <NewsGrid articles={related} />
        </div>
      </div>
    </section>
  );
}

function ArticleUnavailable() {
  return (
    <PageHero
      variant="compact"
      eyebrow="Club news"
      title={["Story", "unavailable."]}
      crumbs={[{ label: "News", href: "/news" }, { label: "Story unavailable" }]}
      lead={<p>This story can&apos;t be loaded right now. Please try again in a few minutes.</p>}
    />
  );
}

async function ArticleView({ params }: ArticlePageProps) {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status === "missing") notFound();
  if (lookup.status === "unavailable") return <ArticleUnavailable />;

  const { article } = lookup;
  const path = `/news/${article.slug}`;
  const crumbs = articleCrumbs(article).map((crumb) => ({ name: crumb.label, path: crumb.href ?? path }));
  const structured = newsArticleJsonLd(article);
  const backHref = article.category ? newsPath({ page: 1, category: article.category.slug }) : "/news";

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      {structured ? <JsonLd data={structured} /> : null}
      <ArticleHero article={article} hasCover={article.cover !== null} />
      <div className="bg-ivory-50 pb-section">
        {article.cover ? <CoverFigure cover={article.cover} /> : null}
        <div className="container-site grid gap-14 pt-section-sm lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7 lg:col-start-5">
            <ArticleBody markdown={article.body} />
          </div>
          <aside aria-label="About this story" className="lg:col-span-3 lg:col-start-1 lg:row-start-1">
            <div className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              {article.match ? <MatchLink match={article.match} /> : null}
              <ShareLinks url={new URL(path, getSiteUrl()).toString()} title={article.title} />
              <Link
                href={backHref}
                className="group inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase"
              >
                <ArrowLeft aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:-translate-x-1" />
                <span className="link-underline">{article.category ? `More ${article.category.name}` : "All news"}</span>
              </Link>
            </div>
          </aside>
        </div>
      </div>
      <Suspense fallback={null}>
        <RelatedArticles article={article} />
      </Suspense>
    </>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-hidden className="surface-dark bg-navy-950">
      <div className="container-site pt-[calc(var(--header-h)+3.5rem)] pb-20">
        <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-10 h-3 w-24 animate-pulse rounded bg-white/10" />
        <div className="mt-6 h-12 w-3/4 animate-pulse rounded bg-white/10" />
        <div className="mt-3 h-12 w-1/2 animate-pulse rounded bg-white/10" />
        <div className="mt-8 h-4 w-2/3 animate-pulse rounded bg-white/10" />
      </div>
    </div>
  );
}

/** A published article: headline, cover, body, sharing, match link and related stories. */
export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleView params={params} />
    </Suspense>
  );
}
