import Image from "next/image";
import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";
import type { Sponsor } from "@/content/sponsors";

function headingId(sponsor: Sponsor): string {
  return `sponsor-${sponsor.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

/**
 * A confirmed sponsor: its logo beside its name (as on its own site), what it
 * does for the club, its own description, and a link to its website. Used
 * on the home page and the partnerships page, each of which gives it an h2
 * above, so its name is an h3.
 */
export function SponsorCard({ sponsor, className }: { sponsor: Sponsor; className?: string }) {
  const id = headingId(sponsor);
  return (
    <article
      aria-labelledby={id}
      className={cn(
        "surface-dark grain relative overflow-hidden rounded-[4px] bg-navy-950 p-8 text-ivory-50 shadow-card sm:p-10",
        className,
      )}
    >
      <div className="relative flex flex-col gap-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* The name is written out beside it, so the logo itself adds nothing for a screen reader. */}
          <Image
            src={sponsor.logo.src}
            alt=""
            width={sponsor.logo.width}
            height={sponsor.logo.height}
            sizes="96px"
            className="h-14 w-auto shrink-0 self-start sm:h-16 sm:self-center"
          />
          <div>
            <p className="eyebrow text-[0.65rem] text-gold-300">{sponsor.role}</p>
            <h3 id={id} className="mt-2 font-display text-2xl leading-tight font-extrabold tracking-tight uppercase">
              {sponsor.name}
            </h3>
            <p className="mt-1 text-sm text-navy-200">{sponsor.tagline}</p>
          </div>
        </div>

        <p className="border-l-2 border-gold-400 pl-5 font-medium leading-relaxed text-ivory-50">{sponsor.support}</p>
        <p className="leading-relaxed text-ivory-50/75">{sponsor.summary}</p>

        <ul aria-label={`What ${sponsor.name} does`} className="flex flex-wrap gap-2">
          {sponsor.services.map((service) => (
            <li
              key={service}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-ivory-50/90"
            >
              {service}
            </li>
          ))}
        </ul>

        {/* "noopener" without "noreferrer", so the sponsor can see visits that come from the club. */}
        <a
          href={sponsor.url}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 w-fit items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
        >
          {/* The arrow sits in the text flow, so on a narrow card it follows the last word. */}
          <span>
            <span className="link-underline">Visit {sponsor.name}</span>
            <ArrowUpRight aria-hidden className="ml-2 inline-block size-4 align-[-0.2em]" />
          </span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
