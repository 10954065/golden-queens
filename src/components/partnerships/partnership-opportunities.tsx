import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { partnershipOpportunities } from "@/content/partnerships";
import { PARTNERSHIP_INTERESTS } from "@/features/enquiries/options";

/** The ways of working together listed on the enquiry form, less "Not sure yet". */
const opportunities = PARTNERSHIP_INTERESTS.flatMap((interest) =>
  interest.value === "undecided"
    ? []
    : [{ key: interest.value, title: interest.label, body: partnershipOpportunities[interest.value] }],
);

/** Ways to partner: starting points for a conversation, not fixed packages. */
export function PartnershipOpportunities() {
  return (
    <section id="opportunities" aria-labelledby="opportunities-heading" className="bg-white py-section">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="eyebrow text-gold-700">Partnership opportunities</p>
            <h2 id="opportunities-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              Ways to <span className="text-crimson-600">work together</span>
            </h2>
            <p className="mt-6 leading-relaxed text-stone-600">
              Every partnership is shaped with the partner. These are starting points for a conversation, not fixed
              packages, and an enquiry can combine several of them.
            </p>
            <Button asChild variant="navy" size="lg" className="mt-8">
              <Link href="#enquire">
                Start an enquiry <ArrowRight aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        <ol className="divide-y divide-navy-950/10 border-y border-navy-950/10 lg:col-span-8">
          {opportunities.map((opportunity, index) => (
            <Reveal
              as="li"
              key={opportunity.key}
              delay={Math.min(index, 4) * 0.04}
              className="group grid gap-3 py-7 sm:grid-cols-[4.5rem_1fr] sm:gap-6 sm:py-8"
            >
              <span
                aria-hidden
                className="tabular font-display text-3xl leading-none font-extrabold text-transparent transition-colors duration-300 [-webkit-text-stroke:1px_var(--color-gold-600)] group-hover:text-gold-500"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase">
                  {opportunity.title}
                </h3>
                <p className="mt-2 max-w-2xl leading-relaxed text-stone-600">{opportunity.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
