import Link from "next/link";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { mottoMeaning } from "@/content/club";

/** Partnership and community, closed by the meaning of the club motto. */
export function ClubCommunity() {
  const [mottoFirst, mottoSecond] = siteConfig.motto.split(" ");
  return (
    <section id="community" aria-labelledby="community-heading" className="overflow-hidden bg-ivory-100 py-section">
      <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Our community
            </p>
            <h2 id="community-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              Moving forward <span className="text-crimson-600">as one</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">
              Golden Queens welcomes meaningful relationships with individuals, businesses, organisations,
              educational institutions and healthcare providers who share a commitment to girls&apos; development
              and women&apos;s sport.
            </p>
            <p className="mt-4 leading-relaxed text-stone-600">
              The club seeks partnerships founded on shared objectives, clear responsibilities and long-term value.
              It also aims to remain connected to its community and to create positive opportunities through
              football.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild variant="navy" size="lg">
                <Link href="/partnerships">Partner with us</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/contact">Contact the club</Link>
              </Button>
            </div>
          </Reveal>
        </div>

        <Reveal
          delay={0.1}
          as="figure"
          className="surface-dark grain relative isolate overflow-hidden rounded-[4px] bg-navy-950 p-8 text-ivory-50 sm:p-12 lg:col-span-7"
        >
          <div className="absolute inset-0 -z-10">
            <ClubPhoto slug="night-huddle" sizes="(min-width: 1024px) 55vw, 100vw" className="opacity-35" />
            <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/85 to-navy-950/40" />
          </div>
          <figcaption className="eyebrow flex items-center gap-3 text-gold-300">
            <span aria-hidden className="rule-gold w-8" />
            Our motto
          </figcaption>
          <p className="mt-8 font-display text-display-md leading-[0.95] font-extrabold uppercase">
            <span className="block">{mottoFirst}</span>
            <span className="block text-gold-300">{mottoSecond}</span>
          </p>
          <blockquote className="mt-10 max-w-xl space-y-4 text-lg leading-relaxed text-navy-100">
            {mottoMeaning.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}
