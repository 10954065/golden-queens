import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SponsorCard } from "@/components/partnerships/sponsor-card";
import { sponsors } from "@/content/sponsors";

/** The club's confirmed sponsors, with their logos. Renders nothing while there are none. */
export function SponsorSpotlight() {
  if (sponsors.length === 0) return null;
  const eyebrow = sponsors.length === 1 ? "Our sponsor" : "Our sponsors";

  return (
    <section aria-labelledby="sponsors-heading" className="bg-white py-section">
      <div className="container-site grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow text-gold-700">{eyebrow}</p>
          <h2 id="sponsors-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
            Proudly <span className="text-gold-700">supported by</span>
          </h2>
          <p className="mt-6 text-lead text-stone-600">
            With thanks for backing Golden Queens and the young women it develops.
          </p>
          <Link
            href="/partnerships"
            className="mt-8 inline-flex min-h-11 items-center font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase underline decoration-gold-500 underline-offset-4 hover:decoration-2"
          >
            Become a partner →
          </Link>
        </Reveal>

        <div className="grid gap-6 lg:col-span-7">
          {sponsors.map((sponsor, index) => (
            <Reveal key={sponsor.name} delay={0.08 + index * 0.06}>
              <SponsorCard sponsor={sponsor} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
