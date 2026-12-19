import Link from "next/link";
import { Briefcase, Building2, GraduationCap, HeartPulse, UserRound } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

const partnerTypes = [
  { label: "Individuals", icon: UserRound },
  { label: "Businesses", icon: Briefcase },
  { label: "Organisations", icon: Building2 },
  { label: "Educational institutions", icon: GraduationCap },
  { label: "Healthcare providers", icon: HeartPulse },
] as const;

/** Partnership and community invitation. Deliberately shows no partner logos. */
export function Community() {
  return (
    <section aria-labelledby="community-heading" className="overflow-hidden bg-ivory-100 py-section">
      <div className="container-site grid items-center gap-16 lg:grid-cols-12">
        <div className="relative grid grid-cols-5 gap-3 lg:col-span-6">
          <Reveal className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-[4px]">
            <ClubPhoto slug="teammates" sizes="(min-width: 1024px) 28vw, 58vw" />
          </Reveal>
          <div className="col-span-2 flex flex-col gap-3 pt-16">
            <Reveal delay={0.1} className="relative aspect-square overflow-hidden rounded-[4px]">
              <ClubPhoto slug="high-five" sizes="(min-width: 1024px) 18vw, 38vw" />
            </Reveal>
            <Reveal delay={0.18} className="relative aspect-[3/4] overflow-hidden rounded-[4px]">
              <ClubPhoto slug="group-drill" sizes="(min-width: 1024px) 18vw, 38vw" />
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-6">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Partnership &amp; community
            </p>
            <h2 id="community-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              Stronger together, <span className="text-crimson-600">beyond the pitch</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">
              Golden Queens welcomes meaningful relationships with people and organisations who share a commitment
              to girls&apos; development and women&apos;s sport.
            </p>
            <p className="mt-4 leading-relaxed text-stone-600">
              We believe in partnerships founded on shared objectives, clear responsibilities and long-term value —
              and in staying connected to the community the club serves.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <ul aria-label="Who we welcome as partners" className="mt-8 flex flex-wrap gap-2">
              {partnerTypes.map(({ label, icon: Icon }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-navy-950/15 bg-white px-4 py-2 text-sm font-medium text-navy-950"
                >
                  <Icon aria-hidden className="size-4 text-gold-700" strokeWidth={1.75} />
                  {label}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.14}>
            <blockquote className="mt-10 border-l-2 border-gold-500 pl-6">
              <p className="font-serif text-2xl leading-snug text-navy-950 italic">
                “Every player matters, every contribution counts, and together we can build something that lasts.”
              </p>
              <footer className="mt-3 eyebrow text-[0.65rem] text-stone-500">Our motto · Stronger! Together!</footer>
            </blockquote>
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
      </div>
    </section>
  );
}
