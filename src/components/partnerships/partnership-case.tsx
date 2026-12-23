import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { locationLabel, siteConfig } from "@/config/site";
import { partnershipApproach, partnershipPrinciples, partnershipVision } from "@/content/partnerships";

const glance = [
  { label: "Established", value: String(siteConfig.founded) },
  { label: "Home ground", value: locationLabel },
  { label: "Focus", value: "Grassroots development of girls, beginners included" },
  { label: "Values", value: siteConfig.values.map((value) => value.title).join(", ") },
] as const;

/** Why partner with Golden Queens: the long-term vision, and the club at a glance. */
export function PartnershipCase() {
  return (
    <section id="why" aria-labelledby="why-heading" className="overflow-hidden bg-white py-section">
      <div className="container-site grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow text-gold-700">Why partner with us</p>
          <h2 id="why-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
            A club built for <span className="text-crimson-600">the long term</span>
          </h2>
          <p className="mt-6 text-lead text-stone-600">{partnershipVision}</p>
          <p className="mt-5 leading-relaxed text-stone-600">{partnershipApproach}</p>

          <ul aria-label="What the club looks for in a partnership" className="mt-10 grid gap-3 sm:grid-cols-3">
            {partnershipPrinciples.map((principle, index) => (
              <li key={principle} className="border-t-2 border-gold-500 pt-4">
                <span aria-hidden className="tabular font-display text-sm font-bold text-gold-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-1 block font-display text-base leading-snug font-bold text-navy-950 uppercase">
                  {principle}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] sm:aspect-[5/4] lg:aspect-[4/5]">
            <ClubPhoto slug="squad-lineup-close" sizes="(min-width: 1024px) 45vw, 100vw" />
            <div className="absolute inset-0 bg-linear-to-t from-navy-950/70 via-transparent to-transparent" />
          </div>
          <div className="relative -mt-24 ml-4 rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card sm:-mt-32 sm:ml-auto sm:max-w-sm sm:p-8 lg:-ml-12">
            <p className="eyebrow text-[0.65rem] text-gold-700">The club at a glance</p>
            <dl className="mt-5 space-y-4">
              {glance.map((item) => (
                <div key={item.label} className="border-t border-navy-950/10 pt-4 first:border-t-0 first:pt-0">
                  <dt className="font-display text-[0.7rem] font-semibold tracking-[0.14em] text-stone-500 uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 leading-snug font-semibold text-navy-950">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
