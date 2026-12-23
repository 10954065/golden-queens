import type { LucideIcon } from "lucide-react";
import { Goal, GraduationCap, HeartPulse, Sprout, Users } from "lucide-react";
import { cn } from "cn";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { partnershipPillars, type PartnershipPillar } from "@/content/partnerships";

const icons: Record<PartnershipPillar["key"], LucideIcon> = {
  "womens-football": Goal,
  youth: Sprout,
  community: Users,
  education: GraduationCap,
  welfare: HeartPulse,
};

function PillarNumber({ index, className }: { index: number; className?: string }) {
  return (
    <span aria-hidden className={cn("tabular font-display text-sm font-bold", className)}>
      {String(index + 1).padStart(2, "0")}
    </span>
  );
}

/** A large photo card for the first two areas. */
function FeatureCard({ pillar, index }: { pillar: PartnershipPillar; index: number }) {
  const Icon = icons[pillar.key];
  return (
    <Reveal
      as="li"
      delay={index * 0.06}
      className={cn(
        "group surface-dark relative isolate flex min-h-[22rem] flex-col overflow-hidden rounded-[4px] bg-navy-950 p-7 text-ivory-50 sm:p-9",
        index === 0 ? "lg:col-span-7 lg:min-h-[28rem]" : "lg:col-span-5 lg:min-h-[28rem]",
      )}
    >
      <div className="absolute inset-0 -z-10">
        <ClubPhoto
          slug={pillar.photo}
          sizes={index === 0 ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 40vw, 100vw"}
          className="opacity-45 transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/75 to-navy-950/20" />
      </div>
      <div className="flex items-center justify-between">
        <PillarNumber index={index} className="text-gold-300" />
        <span className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-gold-300 backdrop-blur-sm">
          <Icon aria-hidden className="size-5" strokeWidth={1.6} />
        </span>
      </div>
      <div className="mt-auto max-w-lg">
        <h3 className="font-display text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">{pillar.title}</h3>
        <p className="mt-3 leading-relaxed text-navy-100">{pillar.body}</p>
      </div>
    </Reveal>
  );
}

/** A lighter card for the remaining areas. */
function PlainCard({ pillar, index }: { pillar: PartnershipPillar; index: number }) {
  const Icon = icons[pillar.key];
  return (
    <Reveal
      as="li"
      delay={index * 0.06}
      className="flex flex-col rounded-[4px] border border-navy-950/10 bg-white p-7 transition-[border-color,box-shadow] duration-300 hover:border-navy-950/25 hover:shadow-card sm:p-8 lg:col-span-4"
    >
      <div className="flex items-center justify-between">
        <PillarNumber index={index} className="text-gold-700" />
        <Icon aria-hidden className="size-6 text-crimson-600" strokeWidth={1.6} />
      </div>
      <h3 className="mt-10 font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase">{pillar.title}</h3>
      <p className="mt-3 leading-relaxed text-stone-600">{pillar.body}</p>
    </Reveal>
  );
}

/** What a partnership supports: five areas of the club's work. */
export function PartnershipPillars() {
  const [first, second, ...rest] = partnershipPillars;
  return (
    <section id="impact" aria-labelledby="impact-heading" className="bg-ivory-100 py-section">
      <div className="container-site">
        <SectionHeading
          id="impact-heading"
          eyebrow="What your support makes possible"
          title={
            <>
              Invest in girls, <span className="text-gold-700">grow the women&apos;s game</span>
            </>
          }
          lead="A partnership with Golden Queens supports the areas the club was founded on."
          className="text-navy-950"
        />

        <ol className="mt-14 grid gap-4 lg:grid-cols-12">
          {first ? <FeatureCard pillar={first} index={0} /> : null}
          {second ? <FeatureCard pillar={second} index={1} /> : null}
          {rest.map((pillar, offset) => (
            <PlainCard key={pillar.key} pillar={pillar} index={offset + 2} />
          ))}
        </ol>
      </div>
    </section>
  );
}
