import Link from "next/link";
import { cn } from "cn";
import { newsPath } from "@/features/news/presentation";
import { getNewsCategories } from "@/features/news/queries";
import type { NewsCategorySummary } from "@/features/news/repository";

/**
 * Section navigation for news: all stories, then each category that has
 * published articles (the current one always shows). Each is its own page.
 */
export function CategoryNav({
  categories,
  current,
}: {
  categories: readonly NewsCategorySummary[];
  /** The category being viewed, or undefined on the main news pages. */
  current?: string;
}) {
  const shown = categories.filter((category) => category.articleCount > 0 || category.slug === current);
  const tabs = [{ key: "all", label: "All news", href: "/news", active: current === undefined }].concat(
    shown.map((category) => ({
      key: category.slug,
      label: category.name,
      href: newsPath({ page: 1, category: category.slug }),
      active: category.slug === current,
    })),
  );

  return (
    <nav aria-label="News categories" className="border-b border-navy-950/10 bg-ivory-50">
      <ul className="container-site -mb-px flex gap-8 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => (
          <li key={tab.key} className="shrink-0">
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "inline-flex border-b-2 py-5 font-display text-sm font-semibold tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-500",
                tab.active ? "border-gold-500 text-navy-950" : "border-transparent text-stone-600 hover:text-navy-950",
              )}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The category navigation with live article counts from the database. */
export async function NewsCategoryNav({ current }: { current?: string }) {
  const { categories } = await getNewsCategories();
  return <CategoryNav categories={categories} current={current} />;
}

export function CategoryNavSkeleton() {
  return <div aria-hidden className="h-[3.75rem] border-b border-navy-950/10 bg-ivory-50" />;
}
