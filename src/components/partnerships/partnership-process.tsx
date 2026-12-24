import { cn } from "cn";
import { Handshake } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SponsorCard } from "@/components/partnerships/sponsor-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { siteConfig } from "@/config/site";
import { partnershipProcess } from "@/content/partnerships";
import { sponsors } from "@/content/sponsors";

/**
 * How a partnership comes together, then the club's confirmed sponsors beside
 * an invitation to the partners still to come. Only sponsors listed in
 * content/sponsors, each confirmed by the club, are named or shown.
 */
export function PartnershipProcess() {
  const hasSponsors = sponsors.length > 0;
  return (
    <section id="process" aria-labelledby="process-heading" className="bg-ivory-100 py-section">
      <div className="container-site">
        <SectionHeading
          id="process-heading"
          eyebrow="How it works"
          title={
            <>
              From first message <span className="text-gold-700">to lasting partnership</span>
            </>
          }
          className="text-navy-950"
        />

        <ol className="mt-14 grid gap-px overflow-hidden rounded-[4px] border border-navy-950/10 bg-navy-950/10 sm:grid-cols-2 lg:grid-cols-4">
          {partnershipProcess.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 0.06} className="relative bg-white p-7 sm:p-8">
              <span
                aria-hidden
                className="tabular flex size-10 items-center justify-center rounded-full bg-navy-950 font-display text-sm font-bold text-gold-300"
              >
                {index + 1}
              </span>
              <h3 className="mt-8 font-display text-lg font-extrabold tracking-tight text-navy-950 uppercase">
                {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-stone-600">{step.body}</p>
            </Reveal>
          ))}
        </ol>

        <div className={cn("mt-10 grid gap-6", hasSponsors && "lg:grid-cols-12")}>
          {sponsors.map((sponsor, index) => (
            <Reveal key={sponsor.name} delay={index * 0.06} className="lg:col-span-7">
              <SponsorCard sponsor={sponsor} className="h-full" />
            </Reveal>
          ))}

          <Reveal delay={hasSponsors ? 0.08 : 0} className={cn(hasSponsors && "lg:col-span-5")}>
            <aside
              aria-labelledby="founding-partners-heading"
              className={cn(
                "flex h-full flex-col gap-6 rounded-[4px] border-2 border-dashed border-gold-500/60 bg-white/60 p-7 sm:p-10",
                hasSponsors ? "justify-center" : "sm:flex-row sm:items-center",
              )}
            >
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-700">
                <Handshake aria-hidden className="size-6" strokeWidth={1.6} />
              </span>
              <div>
                <p className="eyebrow text-[0.65rem] text-gold-700">Founding partners</p>
                <h3
                  id="founding-partners-heading"
                  className="mt-2 font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase"
                >
                  {hasSponsors ? "There is room for more partners" : "This space is kept for the club’s first partners"}
                </h3>
                <p className="mt-2 max-w-3xl leading-relaxed text-stone-600">
                  Golden Queens was established in {siteConfig.founded}. Partners who join now help shape the club from its
                  beginning, and are recognised here once agreements are confirmed.
                </p>
                <a
                  href="#enquire"
                  className="mt-6 inline-flex min-h-11 items-center font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase underline decoration-gold-500 underline-offset-4 hover:decoration-2"
                >
                  Make an enquiry →
                </a>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
