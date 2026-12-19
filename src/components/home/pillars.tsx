import { BookOpen, HeartHandshake, Sprout, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { siteConfig, type ClubValue } from "@/config/site";
import type { PhotoSlug } from "@/lib/photos";

const pillarArt: Record<ClubValue["key"], { icon: LucideIcon; photo: PhotoSlug }> = {
  development: { icon: Sprout, photo: "cone-drill" },
  education: { icon: BookOpen, photo: "group-session" },
  welfare: { icon: HeartHandshake, photo: "stretching" },
  unity: { icon: Users, photo: "night-huddle" },
};

/** The club's four confirmed values, as cinematic photo cards. */
export function Pillars() {
  return (
    <section aria-labelledby="pillars-heading" className="bg-white py-section">
      <div className="container-site">
        <SectionHeading
          id="pillars-heading"
          eyebrow="What we stand for"
          title={
            <>
              Four pillars. <span className="text-gold-700">One purpose.</span>
            </>
          }
          lead="Football and education sit at the centre of everything Golden Queens builds, guided by four values that shape every session, every decision and every player's journey."
        />

        <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.values.map((value, index) => {
            const { icon: Icon, photo } = pillarArt[value.key];
            return (
              <Reveal
                as="li"
                key={value.key}
                delay={index * 0.08}
                className="group surface-dark relative isolate flex min-h-[22rem] flex-col overflow-hidden rounded-[4px] bg-navy-950 p-7 text-ivory-50 sm:min-h-[26rem] lg:min-h-[30rem]"
              >
                <div className="absolute inset-0 -z-10">
                  <ClubPhoto
                    slug={photo}
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                    className="opacity-35 grayscale-[35%] transition-[opacity,transform,filter] duration-700 ease-out-expo group-hover:scale-105 group-hover:opacity-55 group-hover:grayscale-0 [@media(hover:none)]:opacity-55 [@media(hover:none)]:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/20" />
                </div>
                <div className="flex items-start justify-between">
                  <span className="font-athletic text-6xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_rgb(255_216_90/0.7)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-gold-300 backdrop-blur-sm">
                    <Icon aria-hidden className="size-5" strokeWidth={1.6} />
                  </span>
                </div>
                <div className="mt-auto">
                  <span
                    aria-hidden
                    className="rule-gold block w-10 origin-left transition-transform duration-500 ease-out-expo group-hover:scale-x-150"
                  />
                  <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight uppercase">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-navy-100">{value.statement}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
