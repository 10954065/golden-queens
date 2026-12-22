import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Reveal } from "@/components/motion/reveal";
import type { ArticleCard } from "@/features/news/repository";
import { ArticleTile } from "./article-cards";

const MAX_STAGGER_STEPS = 5;

/** Three-column grid of article cards. */
export function NewsGrid({ articles }: { articles: readonly ArticleCard[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article, index) => (
        <Reveal as="li" key={article.id} y={16} delay={Math.min(index, MAX_STAGGER_STEPS) * 0.05}>
          <ArticleTile article={article} />
        </Reveal>
      ))}
    </ul>
  );
}

export function NewsUnavailable() {
  return (
    <EmptyState
      title="News can't be shown right now"
      description="Club news is temporarily unavailable. Please try again in a few minutes."
    />
  );
}

/** Honest placeholder for a listing with nothing published yet. */
export function NewsEmpty({ categoryName }: { categoryName?: string }) {
  return (
    <EmptyState
      title={categoryName ? `Nothing in ${categoryName} yet` : "No news published yet"}
      description={
        categoryName
          ? "Stories in this category will appear here once the club publishes them."
          : "Club news, announcements and stories from the development programme will be published here as Golden Queens grows."
      }
      action={
        <Link
          href="#newsletter"
          className="inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase"
        >
          <span className="link-underline">Get club news by email</span>
          <ArrowRight aria-hidden className="size-3.5 text-gold-700" />
        </Link>
      }
    />
  );
}

export function NewsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="aspect-[3/2] animate-pulse rounded-[4px] bg-navy-950/8" />
          <div className="mt-5 h-3 w-1/3 animate-pulse rounded bg-navy-950/8" />
          <div className="mt-4 h-5 w-4/5 animate-pulse rounded bg-navy-950/8" />
          <div className="mt-2 h-5 w-3/5 animate-pulse rounded bg-navy-950/8" />
        </div>
      ))}
    </div>
  );
}
