import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "cn";
import { newsPath, pageWindow } from "@/features/news/presentation";

const stepClass =
  "inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase";

/** Numbered pages for a news listing; page one is the plain listing address. */
export function Pagination({ page, totalPages, category }: { page: number; totalPages: number; category?: string }) {
  if (totalPages <= 1) return null;
  const href = (target: number) => newsPath({ page: target, category });

  return (
    <nav aria-label="Pagination" className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-navy-950/10 pt-8">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={cn(stepClass, "group")}>
          <ArrowLeft aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:-translate-x-1" />
          <span className="link-underline">Newer</span>
        </Link>
      ) : (
        <span aria-hidden className="w-16" />
      )}

      <ol className="flex flex-wrap items-center gap-1">
        {pageWindow(page, totalPages).map((entry, index) =>
          entry === "gap" ? (
            <li key={`gap-${index}`} aria-hidden className="px-2 text-stone-400">
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={href(entry)}
                aria-current={entry === page ? "page" : undefined}
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-full font-display text-sm font-semibold tabular transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
                  entry === page ? "bg-navy-950 text-ivory-50" : "text-navy-900 hover:bg-navy-950/5",
                )}
              >
                <span className="sr-only">Page </span>
                {entry}
              </Link>
            </li>
          ),
        )}
      </ol>

      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={cn(stepClass, "group")}>
          <span className="link-underline">Older</span>
          <ArrowRight aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : (
        <span aria-hidden className="w-16" />
      )}
    </nav>
  );
}
