import {
  Activity,
  Crosshair,
  Footprints,
  GraduationCap,
  MessagesSquare,
  Route,
  ShieldCheck,
  Sprout,
  Sunrise,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { programmeGroups, type ProgrammeAreaKey } from "@/content/academy";

const areaIcons: Record<ProgrammeAreaKey, LucideIcon> = {
  grassroots: Sprout,
  beginners: Footprints,
  technical: Crosshair,
  tactical: Route,
  physical: Activity,
  communication: MessagesSquare,
  teamwork: UsersRound,
  education: GraduationCap,
  welfare: ShieldCheck,
  growth: Sunrise,
};

/** The ten areas of the development programme, in four groups. */
export function ProgrammeAreas() {
  return (
    <section id="programme" aria-labelledby="programme-heading" className="bg-white py-section">
      <div className="container-site">
        <SectionHeading
          id="programme-heading"
          eyebrow="What players learn"
          title={
            <>
              Ten areas of <span className="text-crimson-600">development</span>
            </>
          }
          lead="Players are introduced to the technical, physical, tactical and social elements of the game in a structured and progressive way, with attention to their age, experience and individual development."
        />

        <div className="mt-16 divide-y divide-navy-950/10 border-y border-navy-950/10">
          {programmeGroups.map((group, index) => (
            <Reveal key={group.title} className="grid gap-8 py-10 lg:grid-cols-12 lg:gap-12 lg:py-14">
              <div className="lg:col-span-4">
                <p aria-hidden className="tabular font-display text-sm font-bold text-gold-700">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase">
                  {group.title}
                </h3>
                <p className="mt-2 max-w-xs leading-relaxed text-stone-600">{group.summary}</p>
              </div>
              <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-3">
                {group.areas.map((area) => {
                  const Icon = areaIcons[area.key];
                  return (
                    <li key={area.key}>
                      <span className="flex size-11 items-center justify-center rounded-[3px] bg-navy-950 text-gold-300">
                        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                      </span>
                      <h4 className="mt-5 font-display text-lg font-bold tracking-tight text-navy-950 uppercase">
                        {area.title}
                      </h4>
                      <p className="mt-2 leading-relaxed text-stone-600">{area.body}</p>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
