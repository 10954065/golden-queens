import Link from "next/link";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { Breadcrumbs, type Crumb } from "@/components/sections/breadcrumbs";
import type { ArticleDetail } from "@/features/news/article-detail";
import { articleByline, newsPath } from "@/features/news/presentation";
import { formatLongDate, toIsoString } from "@/lib/format";

/** Crumbs for an article: News, its category, then the article itself. */
export function articleCrumbs(article: Pick<ArticleDetail, "title" | "category">): Crumb[] {
  return [
    { label: "News", href: "/news" },
    ...(article.category ? [{ label: article.category.name, href: newsPath({ page: 1, category: article.category.slug }) }] : []),
    { label: article.title },
  ];
}

/** Dark editorial opener: category, headline, standfirst and byline. */
export function ArticleHero({ article, hasCover }: { article: ArticleDetail; hasCover: boolean }) {
  return (
    <section className="surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50">
      <CrownMark className="pointer-events-none absolute -right-24 -bottom-26 -z-10 w-[34rem] text-white/[0.03]" />
      <div className={`container-site pt-[calc(var(--header-h)+3.5rem)] ${hasCover ? "pb-32 md:pb-40" : "pb-14 md:pb-20"}`}>
        <Breadcrumbs items={articleCrumbs(article)} className="mb-8" />
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {article.isDemo ? <DemoBadge /> : null}
            {article.category ? (
              <Link
                href={newsPath({ page: 1, category: article.category.slug })}
                className="eyebrow text-gold-300 transition-colors hover:text-gold-200"
              >
                {article.category.name}
              </Link>
            ) : (
              <p className="eyebrow text-gold-300">Club news</p>
            )}
          </div>
          <h1 className="mt-6 font-display text-display-md font-extrabold text-balance uppercase">{article.title}</h1>
          {article.excerpt ? <p className="mt-6 max-w-2xl text-lead text-navy-100">{article.excerpt}</p> : null}
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-xs font-semibold tracking-[0.14em] text-navy-200 uppercase">
            <span className="text-ivory-50">By {articleByline(article.bylineName)}</span>
            <span aria-hidden className="size-1 rounded-full bg-gold-400" />
            <time dateTime={toIsoString(article.publishedAt)}>{formatLongDate(article.publishedAt)}</time>
            <span aria-hidden className="size-1 rounded-full bg-gold-400" />
            <span>{article.readingMinutes} min read</span>
          </p>
        </div>
      </div>
    </section>
  );
}
