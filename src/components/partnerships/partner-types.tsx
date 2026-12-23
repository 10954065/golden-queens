import type { LucideIcon } from "lucide-react";
import { Building2, Goal, GraduationCap, HandHeart, Stethoscope, UserRound } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PARTNER_TYPES, type PartnerType } from "@/features/enquiries/options";

/** The partner types as the brief lists them, for headings. */
const titles: Record<PartnerType, string> = {
  business: "Businesses",
  organisation: "Organisations",
  education: "Educational institutions",
  healthcare: "Healthcare providers",
  individual: "Individuals",
  football: "Football stakeholders",
};

const icons: Record<PartnerType, LucideIcon> = {
  business: Building2,
  organisation: HandHeart,
  education: GraduationCap,
  healthcare: Stethoscope,
  individual: UserRound,
  football: Goal,
};

/** Who the club welcomes as partners, on the dark surface between the light sections. */
export function PartnerTypes() {
  return (
    <section
      id="who"
      aria-labelledby="who-heading"
      className="surface-dark grain relative isolate overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow text-gold-300">Who we work with</p>
          <h2 id="who-heading" className="mt-5 text-display-md font-extrabold uppercase">
            Partners who <span className="text-gold-300">share our purpose</span>
          </h2>
          <p className="mt-6 leading-relaxed text-navy-100">
            Golden Queens welcomes meaningful relationships with anyone who shares a commitment to girls&apos;
            development and women&apos;s sport.
          </p>
        </Reveal>

        <ul className="grid gap-px overflow-hidden rounded-[4px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-8">
          {PARTNER_TYPES.map((type, index) => {
            const Icon = icons[type.value];
            return (
              <Reveal
                as="li"
                key={type.value}
                delay={index * 0.05}
                className="group flex gap-5 bg-navy-950 p-6 transition-colors duration-300 hover:bg-navy-900 sm:p-8"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-gold-400/30 text-gold-300 transition-colors duration-300 group-hover:border-gold-300 group-hover:bg-gold-300/10">
                  <Icon aria-hidden className="size-5" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight uppercase">{titles[type.value]}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-200">{type.hint}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
