import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import type { ArticleCard } from "@/features/news/repository";
import { formatLongDate, toIsoString } from "@/lib/format";

type HeadingLevel = "h2" | "h3";

/** Category, date and reading time, in the small uppercase editorial style. */
export function ArticleMeta({ article, className }: { article: ArticleCard; className?: string }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[0.7rem] font-semibold tracking-[0.14em] text-stone-500 uppercase",
        className,
      )}
    >
      {article.category ? <span className="text-crimson-600">{article.category.name}</span> : null}
      <time dateTime={toIsoString(article.publishedAt)}>{formatLongDate(article.publishedAt)}</time>
      <span>{article.readingMinutes} min read</span>
    </p>
  );
}

/** A consented cover photo, or the club crest on navy when there is none. */
export function ArticleCover({
  article,
  sizes,
  priority = false,
  className,
}: {
  article: ArticleCard;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-[4px] bg-navy-950", className)}>
      {article.cover ? (
        <Image
          src={article.cover.url}
          alt={article.cover.alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder={article.cover.blurDataUrl ? "blur" : "empty"}
          blurDataURL={article.cover.blurDataUrl ?? undefined}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-navy-800 to-navy-950">
          <CrownMark className="w-16 text-gold-400/30" />
        </div>
      )}
    </div>
  );
}

/** The lead story: a large cover, headline and standfirst. */
export function LeadStory({
  article,
  as: Heading = "h3",
  priority = false,
}: {
  article: ArticleCard;
  as?: HeadingLevel;
  priority?: boolean;
}) {
  return (
    <Link href={`/news/${article.slug}`} className="group block">
      <ArticleCover article={article} sizes="(min-width: 1024px) 55vw, 100vw" priority={priority} className="aspect-[16/10]" />
      <div className="mt-6">
        {article.isDemo ? <DemoBadge className="mb-3" /> : null}
        <ArticleMeta article={article} />
        <Heading className="mt-3 font-display text-display-sm font-extrabold text-balance text-navy-950 uppercase group-hover:text-navy-700">
          {article.title}
        </Heading>
        {article.excerpt ? <p className="mt-4 max-w-2xl leading-relaxed text-stone-600">{article.excerpt}</p> : null}
      </div>
    </Link>
  );
}

/** A small thumbnail beside the headline, for secondary stories. */
export function CompactStory({ article, as: Heading = "h3" }: { article: ArticleCard; as?: HeadingLevel }) {
  return (
    <Link href={`/news/${article.slug}`} className="group grid grid-cols-[7.5rem_1fr] gap-5 sm:grid-cols-[10rem_1fr]">
      <ArticleCover article={article} sizes="10rem" className="aspect-[4/3]" />
      <div className="min-w-0">
        {article.isDemo ? <DemoBadge compact className="mb-2" /> : null}
        <ArticleMeta article={article} />
        <Heading className="mt-2 font-display text-lg leading-snug font-bold text-navy-950 group-hover:text-navy-700">
          {article.title}
        </Heading>
      </div>
    </Link>
  );
}

/** A grid card: cover above, then meta, headline and a clipped standfirst. */
export function ArticleTile({ article, as: Heading = "h3" }: { article: ArticleCard; as?: HeadingLevel }) {
  return (
    <Link href={`/news/${article.slug}`} className="group flex h-full flex-col">
      <ArticleCover article={article} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="aspect-[3/2]" />
      <div className="mt-5 flex flex-1 flex-col">
        {article.isDemo ? <DemoBadge compact className="mb-3 self-start" /> : null}
        <ArticleMeta article={article} />
        <Heading className="mt-3 font-display text-xl leading-snug font-bold text-balance text-navy-950 group-hover:text-navy-700">
          {article.title}
        </Heading>
        {article.excerpt ? <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">{article.excerpt}</p> : null}
      </div>
    </Link>
  );
}
