import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MatchReport } from "@/features/fixtures/match-detail";
import { formatLongDate, toIsoString } from "@/lib/format";

/** The published match report, previewed on the match page and linked to the news article. */
export function MatchReportCard({ report }: { report: MatchReport }) {
  return (
    <section
      aria-labelledby="match-report-heading"
      className="surface-dark grain relative overflow-hidden rounded-[4px] bg-navy-950 p-7 text-ivory-50 sm:p-10"
    >
      <p className="eyebrow text-gold-300">Match report</p>
      <h2 id="match-report-heading" className="mt-3 font-display text-display-sm font-extrabold text-balance uppercase">
        {report.title}
      </h2>
      {report.excerpt ? <p className="mt-4 max-w-2xl leading-relaxed text-navy-100">{report.excerpt}</p> : null}
      <p className="mt-5 text-sm text-navy-200">
        {report.bylineName ? <>{report.bylineName} · </> : null}
        <time dateTime={toIsoString(report.publishedAt)}>{formatLongDate(report.publishedAt)}</time>
      </p>
      <Link
        href={`/news/${report.slug}`}
        className="mt-6 inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
      >
        Read the full report<span className="sr-only">: {report.title}</span>
        <ArrowRight aria-hidden className="size-3.5" />
      </Link>
    </section>
  );
}
